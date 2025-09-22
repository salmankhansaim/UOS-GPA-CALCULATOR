// Initialize Supabase
const SUPABASE_URL = 'https://qizjdxpqdhtmaupncsiy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFpempkeHBxZGh0bWF1cG5jc2l5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwMjE5ODIsImV4cCI6MjA3MzU5Nzk4Mn0.vkzpLy2xOM-B4pwq36IDKgt1g7ryn3u3-zQmsoBZadA';
// Initialize Supabase


const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Tab switching functionality
document.addEventListener('DOMContentLoaded', function () {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    // Tab switching
    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const tab = button.dataset.tab;

            tabButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');

            tabContents.forEach(content => content.classList.remove('active'));
            document.getElementById(`${tab}-tab`).classList.add('active');

            // Clear messages
            document.getElementById('login-message').textContent = '';
            document.getElementById('signup-message').textContent = '';
        });
    });

    // Check email confirmation
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('type') === 'signup') {
        document.getElementById('login-message').textContent = 'Email confirmed successfully! Please log in.';
        document.getElementById('login-message').className = 'mt-4 text-sm text-center text-green-600';

        // Switch to login tab
        tabButtons.forEach(btn => btn.classList.remove('active'));
        document.querySelector('[data-tab="login"]').classList.add('active');
        tabContents.forEach(content => content.classList.remove('active'));
        document.getElementById('login-tab').classList.add('active');
    }

    // ===== LOGIN FORM SUBMISSION =====
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const loginButton = document.getElementById('login-button');
        const messageElement = document.getElementById('login-message');

        loginButton.innerHTML = 'Logging in... <div class="loader"></div>';
        loginButton.disabled = true;
        messageElement.textContent = '';

        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password
            });

            if (error) throw error;

            if (data.user) {
                // Store user in localStorage
                localStorage.setItem('user', JSON.stringify({
                    id: data.user.id,
                    email: data.user.email
                }));

                // Redirect to index.html
                window.location.href = 'index.html';
            }

        } catch (error) {
            messageElement.textContent = error.message;
            messageElement.className = 'mt-4 text-sm text-center text-red-600';
        } finally {
            loginButton.innerHTML = 'Login';
            loginButton.disabled = false;
        }
    });

    // ===== SIGNUP FORM SUBMISSION =====
    document.getElementById('signup-form').addEventListener('submit', async (e) => {
        e.preventDefault();

        const firstName = document.getElementById('signup-firstname').value;
        const lastName = document.getElementById('signup-lastname').value;
        const contact = document.getElementById('signup-contact').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const signupButton = document.getElementById('signup-button');
        const messageElement = document.getElementById('signup-message');

        signupButton.innerHTML = 'Creating account... <div class="loader"></div>';
        signupButton.disabled = true;
        messageElement.textContent = '';

        try {
            const { data: authData, error: authError } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        first_name: firstName,
                        last_name: lastName,
                        phone: contact
                    },
                    emailRedirectTo: `${window.location.origin}${window.location.pathname}?type=signup`
                }
            });

            if (authError) throw authError;

            if (authData.user) {
                const userData = {
                    id: authData.user.id,
                    email: authData.user.email,
                    first_name: firstName,
                    last_name: lastName,
                    phone: contact
                };
                localStorage.setItem('user', JSON.stringify(userData));

                // Insert into Supabase table
                const { data, error } = await supabase
                    .from('userdata')
                    .insert([userData]);

                if (error) console.error('Error inserting into userdata table:', error);
                else console.log('User inserted into userdata table:', data);

                messageElement.textContent = 'Registration successful! Please check your email for confirmation.';
                messageElement.className = 'mt-4 text-sm text-center text-green-600';

                document.getElementById('signup-form').reset();

                setTimeout(() => {
                    document.querySelector('[data-tab="login"]').click();
                }, 3000);
            }

        } catch (error) {
            messageElement.textContent = error.message;
            messageElement.className = 'mt-4 text-sm text-center text-red-600';
        } finally {
            signupButton.innerHTML = 'Sign Up';
            signupButton.disabled = false;
        }
    });

});


// Create user profile after successful login
async function createUserProfile(user) {}

// Add password visibility toggle
function setupPasswordToggle() {
    const passwordInputs = document.querySelectorAll('input[type="password"]');
    passwordInputs.forEach(input => {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.className = 'absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500';
        toggle.innerHTML = '<i class="fas fa-eye"></i>';
        
        toggle.addEventListener('click', () => {
            if (input.type === 'password') {
                input.type = 'text';
                toggle.innerHTML = '<i class="fas fa-eye-slash"></i>';
            } else {
                input.type = 'password';
                toggle.innerHTML = '<i class="fas fa-eye"></i>';
            }
        });

        input.parentElement.classList.add('relative');
        input.parentElement.appendChild(toggle);
    });
}

// Initialize password toggle
document.addEventListener('DOMContentLoaded', setupPasswordToggle);