export default function Navigation({ user, onLogout, onChangePassword }) {
    const handleLogout = () => {
        onLogout();
    }

    return (
        <nav className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 p-1.5 rounded-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
                    </div>
                    <span className="text-xl font-bold text-slate-800 tracking-tight">Foundation Flow</span>
                </div>

                <div className="flex items-center gap-4">
                    {onChangePassword && (
                        <button onClick={onChangePassword} className="text-sm text-slate-500 hover:text-blue-600 transition">Change Password</button>
                    )}
                    <button onClick={handleLogout} className="text-sm text-slate-500 hover:text-red-600 transition">Logout</button>
                    <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                        <span className="text-sm font-medium text-slate-700 hidden sm:block">{user.fullName || user.email}</span>
                        <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold border-2 border-white shadow-sm">
                            {(user.fullName || user.email).charAt(0).toUpperCase()}
                        </div>
                    </div>
                </div>
        </nav>
    )
}