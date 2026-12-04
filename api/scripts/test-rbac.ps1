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

    $bookBody = @{
        title = "RBAC Security Test"
        author = "Test Author"
        isbn = "9780306406157"
        genreId = 2
        totalCopies = 1
    } | ConvertTo-Json

    try {
        Invoke-RestMethod -Uri "http://localhost:3000/books" `
            -Method Post -Headers $headers `
            -ContentType "application/json" -Body $bookBody

        Write-Host "SUCCESS: Book creation was permitted."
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
