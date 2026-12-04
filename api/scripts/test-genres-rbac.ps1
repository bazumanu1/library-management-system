$email = Read-Host "Enter your registered email"
$securePassword = Read-Host "Enter your password" -AsSecureString
$password = [System.Net.NetworkCredential]::new("", $securePassword).Password

$loginBody = @{
    email = $email
    password = $password
} | ConvertTo-Json

try {
    $login = Invoke-RestMethod `
        -Uri "http://localhost:3000/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody

    $headers = @{
        Authorization = "Bearer $($login.access_token)"
    }

    $genreBody = @{
        name = "RBAC Security Test Genre"
        description = "Testing librarian-only genre creation"
    } | ConvertTo-Json

    try {
        $result = Invoke-RestMethod `
            -Uri "http://localhost:3000/genres" `
            -Method Post `
            -Headers $headers `
            -ContentType "application/json" `
            -Body $genreBody

        Write-Host "SUCCESS: Genre creation was permitted."
        $result
    }
    catch {
        Write-Host "HTTP Status:" ([int]$_.Exception.Response.StatusCode)
        Write-Host "Response:" $_.ErrorDetails.Message
    }
}
catch {
    Write-Host "Login failed. HTTP Status:" ([int]$_.Exception.Response.StatusCode)
    Write-Host "Response:" $_.ErrorDetails.Message
}
