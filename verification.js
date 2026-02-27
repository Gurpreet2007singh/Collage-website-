// JavaScript for Phone Verification

document.addEventListener('DOMContentLoaded', function() {
    const otpInput = document.getElementById('otp-input');
    const verifyBtn = document.getElementById('verify-btn');
    const messageDiv = document.getElementById('message');
    const certificateDiv = document.getElementById('certificate');

    // Get userId from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const userId = urlParams.get('userId');

    if (!userId) {
        alert('Invalid verification link. Please try registering again.');
        window.location.href = 'login.html';
        return;
    }

    verifyBtn.addEventListener('click', function() {
        const otp = otpInput.value;

        if (otp.length !== 6) {
            messageDiv.textContent = 'Please enter a valid 6-digit OTP.';
            messageDiv.style.color = 'red';
            return;
        }

        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verifying...';

        fetch('/verify-otp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userId, otp }),
        })
        .then(response => response.json())
        .then(data => {
            if (data.error) {
                messageDiv.textContent = data.error;
                messageDiv.style.color = 'red';
                verifyBtn.disabled = false;
                verifyBtn.textContent = 'Verify OTP';
            } else {
                messageDiv.textContent = 'Verification successful! Here is your certificate:';
                messageDiv.style.color = 'green';

                // Display certificate
                const cert = data.certificate;
                document.getElementById('cert-name').textContent = cert.name;
                document.getElementById('cert-phone').textContent = cert.phone;
                document.getElementById('cert-password').textContent = cert.password;
                document.getElementById('cert-address').textContent = cert.address;
                document.getElementById('cert-status').textContent = cert.status;

                certificateDiv.style.display = 'block';

                // Store user ID in localStorage
                localStorage.setItem('userId', data.userId);

                // Redirect to dashboard after showing certificate
                setTimeout(() => {
                    window.location.href = 'dashboard.html';
                }, 5000);
            }
        })
        .catch((error) => {
            console.error('Error:', error);
            messageDiv.textContent = 'Verification failed. Please try again.';
            messageDiv.style.color = 'red';
            verifyBtn.disabled = false;
            verifyBtn.textContent = 'Verify OTP';
        });
    });
});
