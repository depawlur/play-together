# Run with PowerShell 7 from a checkout, or from the extracted project folder.
# Prerequisites: Git, GitHub CLI with an authenticated account, Node.js 20+.
[CmdletBinding()]
param([string]$Name='play-together',[switch]$Publish)
$ErrorActionPreference='Stop'
if ($Name -notmatch '^[A-Za-z0-9][A-Za-z0-9._-]*$') { throw 'Choose a simple repository name.' }
$root=(Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Push-Location $root
try {
    foreach ($app in 'git','gh','node') { Get-Command $app -ErrorAction Stop | Out-Null }
    $owner=gh api user --jq '.login'
    if ($LASTEXITCODE -ne 0 -or -not $owner) { throw 'Sign in to GitHub CLI first.' }
    $repo="$owner/$Name"
    node tools/build.mjs
    if ($LASTEXITCODE -ne 0) {throw 'Build failed.'}
    Write-Output "Target public repository https://github.com/$repo"
    if (!$Publish) {Write-Output 'Preview only. Pass -Publish to create a NEW public repository.';return}
    if (!(Test-Path -LiteralPath '.git')) {
        git init -b main
        if ($LASTEXITCODE) {throw 'Could not initialize git.'}
        git add -- README.md docs src tools
        if ($LASTEXITCODE) {throw 'Could not stage the project.'}
        git -c user.name='Play Together' -c user.email='play-together@users.noreply.github.com' commit -m 'Add family play calendar, offline site and 26 demonstration models'
        if ($LASTEXITCODE) {throw 'Could not create first commit.'}
    }
    if ((git branch --show-current) -ne 'main' -or (git status --porcelain) -or (git remote)) {throw 'Expected clean main in a standalone project with no remotes.'}
    if (git ls-files | Where-Object { $_ -notmatch '^(README\.md$|docs/|src/|tools/)' }) {throw 'Unexpected files. Review before publishing.'}
    gh repo create $repo --public --source=. --remote=origin --push
    if ($LASTEXITCODE) {throw 'Could not create or push the new repository. Check for a name conflict.'}
    gh api --method POST "repos/$repo/pages" -f 'source[branch]=main' -f 'source[path]=/docs'
    if ($LASTEXITCODE) {throw "Check Pages settings at https://github.com/$repo/settings/pages"}
    Write-Output "Pages requested for https://$owner.github.io/$Name/"
} finally {Pop-Location}
