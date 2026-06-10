import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navigation from '../Shared/navigation.jsx';
import ChangePasswordModal from '../common/ChangePasswordModal.jsx';

export default function Dashboard() {
    const [user, setUser] = useState(null);
    const [projects, setProjects] = useState([]);
    const [editingProjectId, setEditingProjectId] = useState(null);

    const navigate = useNavigate();


    // Modal state for adding new projects
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);

    const [newProject, setNewProject] = useState({
        customer_id: '',
        title: '',
        description: '',
        street_address: '',
        city: '',
        state_province: '',
        postal_code: '',
        country_code: '',
        project_type: '',
        start_date: '',
        estimated_end_date: '',
        contractor_id: ''
    });

    const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user || !user.user_id) {
        alert("Error: User not loaded. Please refresh the page.");
        return;
    }

    const url = editingProjectId 
        ? `/api/projects/${editingProjectId}` 
        : '/api/projects/create';
    
    const method = editingProjectId ? 'PUT' : 'POST';

    console.log(url + " " + method);
    try {
        const projectData = {
            ...newProject,
            contractor_id: user.user_id
        };
        
        const response = await fetch(url, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(projectData)
        });

        if (response.ok) {
            setIsModalOpen(false);
            setEditingProjectId(null);
            setNewProject({
                customer_id: '',
                title: '',
                description: '',
                street_address: '',
                city: '',
                state_province: '',
                postal_code: '',
                country_code: '',
                project_type: '',
                start_date: '',
                estimated_end_date: '',
                contractor_id: ''
            }); 
            fetchUserData(user.user_id, user.role); 
        }
    } catch (error) {
        console.error("Error saving project:", error);
    }
};

    // Should grab projects from mysql table
    const fetchUserData = async (userId, role) => {
        try {
            const response = await fetch(`/api/projects`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ user_id: userId, role: role }),
            });

            const data = await response.json();
            setProjects(data);
        } catch (error) {
            console.error("Error fetching user data:", error);
        }
    }

    useEffect(() => {
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));

            fetchUserData(JSON.parse(savedUser).user_id, JSON.parse(savedUser).role);
        } 

    }, [navigate]);


    const handleDelete = async(projectId) => {
        const confirmed = window.confirm("Are you sure you want to delete this project? This action cannot be undone.");
        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(`/api/projects/${projectId}`, {
                method: "DELETE",
            });
            if (response.ok) {
                setProjects(projects.filter((p) => p.project_id != projectId));
            }
        } catch (error) {
            console.error("Error deleting project:", error);
        }
    }


    const handleLogout = () => {
        localStorage.removeItem('user');
        setUser(null);
        setTimeout(() => {
            navigate('/login');
        }, 2000);
    };

    if (!user) return <div className="p-10 text-center">Successfully Logged Out!</div>;

    return (
        <div className="min-h-screen bg-slate-50">

            {/* --- Navigation Bar --- */}
            <Navigation user = {user} onLogout = {handleLogout} onChangePassword={() => setIsPasswordModalOpen(true)} />

            {/* --- Main Content --- */}
            <main className="max-w-7xl mx-auto p-6 sm:p-10">
                <header className="flex justify-between items-end mb-8">
                    <div>
                        <h2 className="text-3xl font-bold text-slate-900">Project Dashboard</h2>
                        <p className="text-slate-500 mt-1">Manage and track your foundation repairs.</p>
                    </div>

                    {/* ONLY SHOW ADD BUTTON IF CONTRACTOR */}
                    {user.role === 'Contractor' && (
                        <button onClick = {() => {
                            setIsModalOpen(true)
                            setNewProject([])
                            setEditingProjectId(null)
                        } 
                        }className=" hover:cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-blue-200 flex items-center gap-2 transition active:scale-95">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
                            New Project
                        </button>   
                    )}
                </header>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 ">
                        {projects.map((project) => (
                        <div 
                        onClick = {() => navigate(`/project/${project.project_id}`)}
                        className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col h-full">
                            <div className="flex justify-between items-start mb-4">
                                {(() => {
                                    const today = new Date();
                                    const startDate = new Date(project.start_date);
                                    
                                    // Set hours to 0 to compare only the calendar day
                                    today.setHours(0, 0, 0, 0);
                                    startDate.setHours(0, 0, 0, 0);

                                    const isActive = startDate <= today;
                                    const isLate = isActive && new Date(project.estimated_end_date) < today; 

                                    return isActive && !isLate ? (
                                        <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                                            Active
                                        </span>
                                    ) : isLate ? (
                                        <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                                            Late
                                        </span>
                                    ) : (
                                        <span className="bg-slate-100 text-slate-500 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                                            Not Started
                                        </span>
                                    );
                                })()}
                                {user.role === 'Contractor' && (
                                    <div className = "flex flex-row gap-2">
                                        <button 
                                        onClick ={(e) => {
                                            e.stopPropagation();
                                            // 1. Prepare the data (format dates for the HTML inputs)
                                            const projectToEdit = {
                                                ...project,
                                                start_date: project.start_date?.split('T')[0] || '',
                                                estimated_end_date: project.estimated_end_date?.split('T')[0] || ''
                                            };
                                            
                                            // 2. Load the data into the form state
                                            setNewProject(projectToEdit); 
                                            setEditingProjectId(project.project_id);
                                            // 3. Open the modal
                                            setIsModalOpen(true);
                                        }}

                                        className = "bg-black/20 hover:bg-blue-400 duration-150 px-2 py-2 rounded-xl text-black z-5 hover:cursor-pointer">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-square-pen-icon lucide-square-pen"><path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/></svg>
                                        </button>
                                        <button className = "bg-black/20 hover:bg-red-400 duration-150 px-2 py-2 rounded-xl z-5 text-black hover:cursor-pointer" onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(project.project_id);
                                        }}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-icon lucide-trash"><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                                        </button>
                                    </div>
                                )}
                            </div>
                            <h3 className="font-bold text-xl text-slate-800 line-clamp-1">{project.title}</h3>
                            <p className="flex-grow text-slate-500 text-sm mt-2">{project.description}</p>
                            <div className="mt-6 pt-4 border-t border-slate-50 flex items-center justify-between">
                                <span className="text-blue-600 font-bold">
                                    End Date: {project.estimated_end_date?.split('T')[0] || 'N/A'}
                                </span>
                                <span className="text-slate-400 text-xs font-medium italic">{user.role === 'Contractor' ? `Client: ${project.clientName}` : `Contractor: ${project.contractorName}`}</span>
                            </div>
                        </div>
                        ))}
                    </div>
            </main>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50 p-4">
                    {/* Increased max-width to 'max-w-2xl' to fit the side-by-side inputs better */}
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 animate-in fade-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800">New Project</h2>
                                <p className="text-slate-500 text-sm">Fill in the details to initialize the foundation repair.</p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {/* Section: Basic Info */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Project Title</label>
                                    <input required type="text" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="e.g. Smith Residence Foundation Repair"
                                        value = {newProject.title || ''}
                                        onChange={(e) => setNewProject({...newProject, title: e.target.value})} />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-semibold text-slate-700 mb-1">Description</label>
                                    <textarea className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none h-20"
                                        placeholder="Detailed description of the structural issues..."
                                        value = {newProject.description || ''}
                                        onChange={(e) => setNewProject({...newProject, description: e.target.value})} />
                                </div>
                            </div>

                            {/* Section: Address */}
                            <div className="border-t border-slate-100 pt-4">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Location Details</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Street Address</label>
                                        <input required type="text" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            value = {newProject.street_address || ''}
                                            onChange={(e) => setNewProject({...newProject, street_address: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">City</label>
                                        <input required type="text" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            value = {newProject.city || ''}
                                            onChange={(e) => setNewProject({...newProject, city: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">State / Province</label>
                                        <input required type="text" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            value = {newProject.state_province || ''}
                                            onChange={(e) => setNewProject({...newProject, state_province: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Postal Code</label>
                                        <input required type="text" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            value = {newProject.postal_code || ''}
                                            onChange={(e) => setNewProject({...newProject, postal_code: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Country Code (e.g. US)</label>
                                        <input required type="text" maxLength="2" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            value = {newProject.country_code || ''}
                                            onChange={(e) => setNewProject({...newProject, country_code: e.target.value})} />
                                    </div>
                                </div>
                            </div>

                            {/* Section: Project Logistics */}
                            <div className="border-t border-slate-100 pt-4">
                                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">Project Logistics</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Project Type</label>
                                        <select required className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            value = {newProject.project_type || ''}
                                            onChange={(e) => setNewProject({...newProject, project_type: e.target.value})}>
                                            <option value="">Select Type</option>
                                            <option value="Repair">Repair</option>
                                            <option value="Inspection">Inspection</option>
                                            <option value="New Construction">New Construction</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                                        <input required type="date" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            value = {newProject.start_date || ''}
                                            onChange={(e) => setNewProject({...newProject, start_date: e.target.value})} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Estimated End Date</label>
                                        <input required type="date" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            value = {newProject.estimated_end_date || ''}
                                            onChange={(e) => setNewProject({...newProject, estimated_end_date: e.target.value})} />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Client ID</label>
                                        <input required type="number" className="w-full p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                            placeholder="Enter the user ID of the client"
                                            value = {newProject.customer_id || ''}
                                            onChange={(e) => setNewProject({...newProject, customer_id: e.target.value})} />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 flex gap-3">
                                <button type="button" onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-3 border border-slate-200 text-slate-600 rounded-xl font-semibold hover:bg-slate-50 transition">
                                    Cancel
                                </button>
                                <button type="submit"
                                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 shadow-lg shadow-blue-200 transition">
                                    Create Project
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Change Password Modal */}
            <ChangePasswordModal 
                userId={user.user_id} 
                isOpen={isPasswordModalOpen} 
                onClose={() => setIsPasswordModalOpen(false)} 
            />
        </div>
    );
}