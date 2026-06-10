import { useState } from 'react';
import { useNavigate } from 'react-router-dom'

export default function Login({ onLoginSuccess }) {
    const [isRegister, setIsRegister] = useState(false);
    const [role, setRole] = useState('Client');
    const [showPassword, setShowPassword] = useState(false);


    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [phone, setPhone] = useState('');

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Dynamic Endpoint Selection
        // If isRegister is true, we go to /register. Otherwise, /login.
        const endpoint = isRegister ? "/api/register" : "/api/login";

        // 2. Dynamic Payload Construction
        // We always need email/password, but we only add extra fields if registering.
        const payload = {
            email,
            password,
            ...(isRegister && { 
                name: fullName, 
                phone: phone, 
                role: role 
            })
        };

        try {
            const response = await fetch(endpoint, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const data = await response.json();

            if (response.ok) {
                // Check if the server sent back user data (common in both login/register)
                if (data.user) {
                    localStorage.setItem('user', JSON.stringify(data.user));
                    onLoginSuccess(data.user);
                    navigate('/dashboard');
                } else if (isRegister) {
                    // If your register route doesn't auto-login, flip them back to the login view
                    alert("Account created successfully! Please log in.");
                    setIsRegister(false);
                }
            } else {
                // Show the specific error from the server (e.g., "Email already in use")
                alert(data.message || "Action failed. Please check your details.");
            }
        } catch (error) {
            console.error("Connection Error:", error);
            alert("An error occurred. Check if the server is running on port 4000.");
        }
    };

  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-50 font-sans">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-xl rounded-2xl border border-slate-100">
        
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-blue-600">Foundation Flow</h1>
          <p className="mt-2 text-slate-500">
            {isRegister ? 'Create your account' : 'Welcome back! Please login'}
          </p>
        </div>

        {/* Role Selector (Only for Register) */}
        {isRegister && (
          <div className="flex p-1 bg-slate-100 rounded-lg">
            <button 
              onClick={() => setRole('Client')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition ${role === 'Client' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
            >
              Client
            </button>
            <button 
              onClick={() => setRole('Contractor')}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition ${role === 'Contractor' ? 'bg-white shadow text-blue-600' : 'text-slate-500'}`}
            >
              Contractor
            </button>
          </div>
        )}

        {/* Form */}
        <form onSubmit = {handleSubmit} className="space-y-4">
            {isRegister && (
                <div className="space-y-4">
                    <div>
                        <label className= 'block text-sm font-medium text-slate-700' >Full Name</label>
                        <input 
                        type="text" 
                        required
                        value = {fullName}
                        onChange = {(e) => setFullName(e.target.value)}
                        className={` w-full px-4 py-2 mt-1 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition`}
                        placeholder="John Doe"
                        />
                    </div>

                    <div>
                        <label className= 'block text-sm font-medium text-slate-700' >Phone Number</label>
                        <input 
                        type="tel" 
                        required
                        value = {phone}
                        onChange = {(e) => setPhone(e.target.value)}
                        className={` w-full px-4 py-2 mt-1 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition`}
                        placeholder="1234567890"
                        />
                    </div>
                </div>
                
            )}

            <div>
                <label className="block text-sm font-medium text-slate-700">Email Address</label>
                <input 
                type="email" 
                required
                value = {email}
                onChange = {(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 mt-1 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
                placeholder="name@company.com"
                />
            </div>

            <div className="relative">
                <label className="block text-sm font-medium text-slate-700">Password</label>
                <div className="relative mt-1">
                    <input 
                        required
                        type={showPassword ? "text" : "password"} // Dynamic type!
                        value = {password}
                        onChange = {(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition pr-10"
                        placeholder="••••••••"
                    />
                    
                    {/* Toggle Button */}
                    <button
                        type="button" // Important: prevents form submission on click
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-blue-600 transition"
                    >
                        {showPassword ? (
                            // "Eye Off" Icon (Visible when text is shown)
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                            </svg>
                        ) : (
                            // "Eye" Icon (Visible when dots are shown)
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                            </svg>
                        )}
                    </button>
                </div>
            </div>

            <button className="w-full py-3 font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transform transition active:scale-95 shadow-lg shadow-blue-200">
                {isRegister ? 'Create Account' : 'Sign In'}
            </button>
        </form>

        {/* Footer Toggle */}
        <div className="text-center">
          <button 
            onClick={() => setIsRegister(!isRegister)}
            className="text-sm text-blue-600 hover:underline font-medium"
          >
            {isRegister ? 'Already have an account? Log in' : "Don't have an account? Register"}
          </button>
        </div>
      </div>
    </div>
  );
}