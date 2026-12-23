param(
  [Parameter(Mandatory=$true)][string]$ImagePath,
  [string]$Lang = "en-US"
)

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Storage.StorageFile, Windows.Storage, ContentType=WindowsRuntime]
[void][Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType=WindowsRuntime]
[void][Windows.Media.Ocr.OcrEngine, Windows.Foundation, ContentType=WindowsRuntime]
[void][Windows.Globalization.Language, Windows.Globalization, ContentType=WindowsRuntime]

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
  $_.Name -eq 'AsTask' -and
  $_.IsGenericMethodDefinition -and
  $_.GetParameters().Count -eq 1 -and
  $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'
}) | Select-Object -First 1

function Await-WinRT($WinRtTask, $ResultType) {
  $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
  $netTask = $asTask.Invoke($null, @($WinRtTask))
  $netTask.Wait(-1) | Out-Null
  return $netTask.Result
}

$resolved = (Resolve-Path $ImagePath).Path
$available = [Windows.Media.Ocr.OcrEngine]::AvailableRecognizerLanguages | ForEach-Object { $_.LanguageTag }
$chosenTag = if ($available -contains $Lang) { $Lang } elseif ($available.Count -gt 0) { $available[0] } else { "" }

if (-not $chosenTag) {
  @{
    ok = $false
    engine = "windows_winocr"
    error = "No Windows OCR recognizer language installed"
    text = ""
    lines = @()
  } | ConvertTo-Json -Compress
  exit 0
}

$fileStream = $null
$ras = $null
try {
  $fileStream = [System.IO.File]::OpenRead($resolved)
  $ras = [System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($fileStream)
  $decoder = Await-WinRT ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($ras)) ([Windows.Graphics.Imaging.BitmapDecoder])
  $bitmap = Await-WinRT ($decoder.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])

  $langObj = [Windows.Globalization.Language]::new($chosenTag)
  $engine = [Windows.Media.Ocr.OcrEngine]::TryCreateFromLanguage($langObj)
  $ocrRes = Await-WinRT ($engine.RecognizeAsync($bitmap)) ([Windows.Media.Ocr.OcrResult])

  $lines = @()
  foreach ($ln in $ocrRes.Lines) {
    $lines += $ln.Text
  }

  @{
    ok = $true
    engine = "windows_winocr"
    language = $chosenTag
    textAngle = $ocrRes.TextAngle
    text = ($lines -join "`n")
    lines = $lines
  } | ConvertTo-Json -Depth 4 -Compress
} finally {
  if ($ras) { $ras.Dispose() }
  if ($fileStream) { $fileStream.Dispose() }
}
