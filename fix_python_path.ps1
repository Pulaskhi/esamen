$pythonRoot = "$env:LOCALAPPDATA\Programs\Python"

Write-Output "Buscando python.exe en $pythonRoot ..."

$pythonExe = Get-ChildItem -Path $pythonRoot -Recurse -Filter "python.exe" -ErrorAction SilentlyContinue | Select-Object -First 1

if ($pythonExe -ne $null) {
    $installDir = Split-Path $pythonExe.FullName
    $scriptsDir = Join-Path $installDir "Scripts"

    Write-Output "Python encontrado en: $installDir"
    Write-Output "Scripts en: $scriptsDir"

    $newPath = "$env:PATH;$installDir;$scriptsDir"
    [Environment]::SetEnvironmentVariable("PATH", $newPath, "User")

    Write-Output "PATH actualizado para el usuario actual."
    Write-Output "Cierra esta ventana y abre una nueva de PowerShell, luego ejecuta:"
    Write-Output "    python --version"
    Write-Output "    pip --version"
} else {
    Write-Output "No se encontró python.exe bajo $pythonRoot"
}
