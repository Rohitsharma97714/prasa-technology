# Read-only local development DB backup. Run from repository root.
# No restore, deletion of a database or volume, or production connection.
$ErrorActionPreference = 'Stop'

function Assert-NativeSuccess([string] $Step) {
    if ($LASTEXITCODE -ne 0) { throw "$Step failed (exit $LASTEXITCODE)." }
}

if (-not (Test-Path 'compose.yaml')) { throw 'Run from the repository root.' }
$database = 'prasa_db'
$dbUser = 'prasa_app'
$identity = docker compose exec -T postgres psql -U $dbUser -d $database -X -At -c 'SELECT current_database();'
Assert-NativeSuccess 'Local database identity check'
if (($identity -join '').Trim() -ne $database) { throw 'Unexpected database identity.' }

$stamp = [DateTime]::UtcNow.ToString('yyyyMMddTHHmmssZ') + '-' + [Guid]::NewGuid().ToString('N').Substring(0,8)
$filename = "prasa_db-$stamp.dump"
$remote = "/tmp/$filename"
$directory = Join-Path (Get-Location).Path 'backups'
$destination = Join-Path $directory $filename
New-Item -ItemType Directory -Path $directory -Force | Out-Null

try {
    docker compose exec -T postgres pg_dump -U $dbUser -d $database --format=custom --no-owner --no-privileges --file=$remote
    Assert-NativeSuccess 'Database backup'
    docker compose exec -T postgres pg_restore --list $remote | Out-Null
    Assert-NativeSuccess 'Archive format check'
    # Copy binary data directly; PowerShell redirection can corrupt binary backups.
    docker compose cp "postgres:${remote}" $destination
    Assert-NativeSuccess 'Copy backup'
    Get-FileHash -Algorithm SHA256 -Path $destination
    Write-Output 'Archive exists and its table of contents was readable. A separate restore rehearsal is still required.'
}
finally {
    docker compose exec -T postgres rm -f $remote
    if ($LASTEXITCODE -ne 0) { Write-Warning 'Could not remove the temporary container backup; clean up only that exact archive.' }
}
