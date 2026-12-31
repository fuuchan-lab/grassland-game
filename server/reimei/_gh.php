<?php
// URL を変えずに、GitHub にあるファイルをそのまま返す。GitHub の main に入れると約5分で反映される。
const SOURCE = 'https://raw.githubusercontent.com/fuuchan-lab/grassland-game/main/site/';
const TTL = 300;
const TYPES = ['html'=>'text/html; charset=utf-8', 'css'=>'text/css; charset=utf-8', 'js'=>'text/javascript; charset=utf-8',
  'xml'=>'application/xml; charset=utf-8', 'svg'=>'image/svg+xml', 'jpg'=>'image/jpeg', 'png'=>'image/png', 'woff2'=>'font/woff2'];

function fail($code) { http_response_code($code); header('Content-Type: text/plain; charset=utf-8'); exit($code === 404 ? 'Not Found' : 'Temporarily Unavailable'); }

$p = isset($_GET['p']) && is_string($_GET['p']) ? $_GET['p'] : '';
if ($p === '' || substr($p, -1) === '/') $p .= 'index.html';
if ($p === 'en') { header('Location: /reimei/en/', true, 301); exit; }
// 英数字で始まる名前だけを許す（.. や隠しファイルは通さない）
if (!preg_match('~^([A-Za-z0-9][A-Za-z0-9_-]*/)*[A-Za-z0-9][A-Za-z0-9_-]*\.([a-z0-9]+)$~D', $p, $m) || !isset(TYPES[$m[2]])) fail(404);

// GitHub への問い合わせを減らすための一時的な控え（公開フォルダーの外に置く）
$cache = sys_get_temp_dir() . '/reimei-' . md5(__DIR__ . $p);
$body = (is_file($cache) && time() - filemtime($cache) < TTL) ? file_get_contents($cache) : false;
if ($body === false) {
  $ch = curl_init(SOURCE . $p);
  curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 15]);
  $got = curl_exec($ch); $code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE); curl_close($ch);
  if ($got !== false && $code === 200) { $body = $got; @file_put_contents($cache, $body, LOCK_EX); }
  elseif ($code === 404) { @unlink($cache); fail(404); }
  elseif (is_file($cache)) $body = file_get_contents($cache);   // GitHub に届かないときは前の控えを返す
  else fail(503);
}
$etag = '"' . md5($body) . '"';
header('Content-Type: ' . TYPES[$m[2]]);
header('Cache-Control: no-cache');
header('ETag: ' . $etag);
if (trim($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) { http_response_code(304); exit; }
header('Content-Length: ' . strlen($body));
echo $body;
