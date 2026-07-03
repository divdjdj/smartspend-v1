param (
    [string]$SourcePath = "public/logo.png",
    [string]$OutputDir = "public"
)

Add-Type -AssemblyName System.Drawing

function Resize-Image {
    param (
        [string]$Src,
        [string]$Dst,
        [int]$Width,
        [int]$Height
    )
    if (-not (Test-Path $Src)) {
        Write-Error "Source file does not exist: $Src"
        return
    }
    
    $srcImg = [System.Drawing.Image]::FromFile($Src)
    $dstImg = New-Object System.Drawing.Bitmap($Width, $Height)
    $graph = [System.Drawing.Graphics]::FromImage($dstImg)
    
    $graph.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graph.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graph.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
    
    $graph.Clear([System.Drawing.Color]::Transparent)
    $graph.DrawImage($srcImg, 0, 0, $Width, $Height)
    
    $dstImg.Save($Dst, [System.Drawing.Imaging.ImageFormat]::Png)
    
    $graph.Dispose()
    $dstImg.Dispose()
    $srcImg.Dispose()
}

$sizes = @(48, 96, 192)
foreach ($size in $sizes) {
    $dstPath = Join-Path $OutputDir "favicon-${size}x${size}.png"
    Write-Host "Generating: $dstPath"
    Resize-Image -Src $SourcePath -Dst $dstPath -Width $size -Height $size
}

$icoPath = Join-Path $OutputDir "favicon.ico"
$src48 = Join-Path $OutputDir "favicon-48x48.png"
Write-Host "Generating: $icoPath"
if (Test-Path $icoPath) {
    Remove-Item $icoPath -Force
}
Copy-Item $src48 $icoPath
