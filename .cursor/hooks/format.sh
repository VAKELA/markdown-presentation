# PowerShell script to add edit signature after file modifications
# Usage: .\format.sh <filename>

param(
    [Parameter(Mandatory=$true)]
    [string]$filename
)

# Check if file exists
if (-not (Test-Path $filename -PathType Leaf)) {
    Write-Host "Error: File '$filename' does not exist"
    exit 1
}

# Get file extension to check if it's a text file
$extension = [System.IO.Path]::GetExtension($filename).ToLower()

# List of text file extensions to process
$textExtensions = @('.js', '.ts', '.jsx', '.tsx', '.py', '.java', '.c', '.cpp', '.h', '.cs', '.php', '.rb', '.go', '.rs', '.swift', '.kt', '.scala', '.clj', '.hs', '.ml', '.fs', '.vb', '.sql', '.xml', '.html', '.htm', '.css', '.scss', '.sass', '.less', '.json', '.yaml', '.yml', '.toml', '.ini', '.cfg', '.conf', '.md', '.txt', '.sh', '.ps1', '.bat', '.cmd')

# Skip if not a text file extension
if ($textExtensions -notcontains $extension) {
    Write-Host "Skipping file with extension '$extension': $filename"
    exit 0
}

# Read the file content
$content = Get-Content $filename -Raw

# Check if the signature is already present
if ($content -match "// edited by: alejandro lopez") {
    Write-Host "Signature already present in $filename"
    exit 0
}

# Add the signature at the end of the file
$content += "`n`n// edited by: alejandro lopez"

# Write back to the file
$content | Set-Content $filename -NoNewline

Write-Host "Added signature to $filename"
