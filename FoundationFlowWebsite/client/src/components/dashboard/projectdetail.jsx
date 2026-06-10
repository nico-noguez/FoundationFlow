import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navigation from '../Shared/navigation.jsx';

export default function ProjectDetail() {
    const { projectId } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [project, setProject] = useState(null);
    const [activeTab, setActiveTab] = useState('updates');
    const [documents, setDocuments] = useState([]);

    const [photos, setPhotos] = useState([]);
    const [isPhotoModalOpen, setIsPhotoModalOpen] = useState(false);
    const [newPhoto, setNewPhoto] = useState({
        caption: '',
        url: '',
        photo_category: 'Progress Update' // Default category
    });

    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');

    // Handler for submitting the update
    const handlePhotoSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`/api/projects/${projectId}/photos`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...newPhoto, uploaded_by: user.user_id })
            });

            if (response.ok) {
                setIsPhotoModalOpen(false);
                setNewPhoto({ caption: '', url: '', photo_category: '' });
                fetchPhotos(projectId);
            }
        } catch (error) {
            console.error("Error saving update:", error);
        }
    };


    // Inside ProjectDetail component
    const [isDocModalOpen, setIsDocModalOpen] = useState(false);
    const [newDoc, setNewDoc] = useState({
        title: '',
        document_type: 'pdf', // Default as requested
        url: ''
    });

    // A handler to submit the doc to your backend
    const handleDocSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch(`/api/projects/${projectId}/documents`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...newDoc, uploaded_by: user.user_id, })
            });

            if (response.ok) {
                setIsDocModalOpen(false);
                setNewDoc({ title: '', document_type: 'pdf', url: '' }); // Reset
                fetchDocuments(projectId);
            }

        } catch (error) {
            console.error("Error saving document:", error);
        }
    };

    const handleDelete = async(document_id) => {
        const confirmed = window.confirm("Are you sure you want to delete this project? This action cannot be undone.");
        if (!confirmed) {
            return;
        }

        try {
            const response = await fetch(`/api/documents/${document_id}`, {
                method: "DELETE",
            });
            if (response.ok) {
                setDocuments(prevDocs => prevDocs.filter(doc => doc.document_id !== document_id));
            }
        } catch (error) {
            console.error("Error deleting project:", error);
        }
    }

    const handleMessageSubmit = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const response = await fetch(`/api/projects/${projectId}/messages`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ 
                    sender_id: user.user_id, 
                    message: newMessage 
                })
            });

            if (response.ok) {
                setNewMessage('');
                fetchMessages(projectId);
            }
        } catch (error) {
            console.error("Error sending message:", error);
        }
    };

    const fetchProjectDetails = async (userId) => {
        try {
            // Adjust this endpoint to fetch a SINGLE project by ID
            const response = await fetch(`/api/projects/${projectId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ user_id: userId })// Pass user_id for access control
            });

            // LOCK 1: Check for HTTP errors (403, 404, 500)
            if (!response.ok) {
                alert("Unauthorized: You do not have access to this project.");
                navigate('/dashboard'); 
                return;
            }

            const data = await response.json();
            setProject(data);
        } catch (error) {
            console.error("Error fetching project:", error);
        }
    };

    const fetchDocuments = async (id) => {
        try {
            const response = await fetch(`/api/projects/${id}/documents`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                }
            });

            if (response.ok) {
                const data = await response.json();
                setDocuments(data);
            } else {
                console.error("Failed to fetch documents");
            }
        }
        catch (error){
            console.error("Error fetching documents: ", error);
        }
    }

    const fetchPhotos = async (id) => {
        try {
            const response = await fetch(`/api/projects/${id}/photos`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                }
            });

            if (response.ok) {
                const data = await response.json();
                setPhotos(data);
            } else {
                console.error("Failed to fetch photos");
            }
        }
        catch (error){
            console.error("Error fetching photos: ", error);
        }
    }

    const fetchMessages = async (id) => {
        try {
            const response = await fetch(`/api/projects/${id}/messages`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                }
            });

            if (response.ok) {
                const data = await response.json();
                setMessages(data);
            } else {
                console.error("Failed to fetch messages");
            }
        }
        catch (error){
            console.error("Error fetching messages: ", error);
        }
    }

    useEffect(() => {
        // Check for user in localStorage on initial load
        const savedUser = localStorage.getItem('user');
        const parsed_user = savedUser ? JSON.parse(savedUser) : null;
        if (savedUser) {
            setUser(parsed_user);
        }
        if (projectId) {
            fetchProjectDetails(parsed_user.user_id);
            fetchDocuments(projectId);
            fetchPhotos(projectId);
            fetchMessages(projectId);
        }
    }, [projectId]);

    if (!project) return <div className="p-10 text-center">Loading Project...</div>;

    const tabs = [
        { id: 'updates', label: 'Updates & Photos' },
        { id: 'documents', label: 'Documents' },
        { id: 'messages', label: 'Messages' }
    ];

    return (
        <div className="min-h-screen bg-slate-50">
            <Navigation user={user} onLogout={() => { localStorage.removeItem('user'); navigate('/'); }} />

            <main className="max-w-7xl mx-auto p-6 sm:p-10">
                {/* Back Button */}
                <button 
                    onClick={() => navigate('/dashboard')}
                    className="mb-6 flex items-center text-slate-500 hover:text-blue-600 font-medium transition group"
                >
                    <svg className="w-5 h-5 mr-2 group-hover:-translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to Dashboard
                </button>

                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
                    {/* Header Section */}
                    <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-start">
                        <div>
                            <span className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider">
                                {project.project_type || 'General'}
                            </span>
                            <h2 className="text-3xl font-bold text-slate-900 mt-2">{project.title}</h2>
                            <p className="text-slate-500">{project.street_address}, {project.city}</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-slate-400 font-medium uppercase">Estimated End</p>
                            <p className="text-lg font-bold text-slate-700">{project.estimated_end_date?.split('T')[0]}</p>
                        </div>
                    </div>

                    {/* Tabs Navigation */}
                    <div className="flex border-b border-slate-200 px-8 gap-8 overflow-x-auto">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`py-4 text-sm font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-all ${
                                    activeTab === tab.id 
                                    ? 'border-blue-600 text-blue-600' 
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Dynamic Tab Content */}
                    <div className="p-8">
                        {activeTab === 'updates' && (
                            <UpdatesTab 
                                user={user} 
                                project={project} 
                                onOpenModal={() => setIsPhotoModalOpen(true)} 
                                photos = {photos}
                            />
                        )}
                        {activeTab === 'documents' && (
                            <DocumentsTab 
                                documents = {documents}
                                user = {user}
                                onOpenModal={() => setIsDocModalOpen(true)} 
                                handleDelete = {handleDelete}
                            />
                        )}
                        {activeTab === 'messages' && (
                            <MessagesTab 
                                project={project} 
                                user={user} 
                                messages={messages}
                                newMessage={newMessage}
                                onMessageChange={setNewMessage}
                                onMessageSubmit={handleMessageSubmit}
                            />
                        )}
                        {activeTab === 'notifications' && <div className="text-slate-500 text-center py-10">No new notifications.</div>}
                    </div>
                </div>
            </main>
            {isDocModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-bold text-slate-800">Add Document</h2>
                            <button onClick={() => setIsDocModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <form onSubmit={handleDocSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Document Title</label>
                                <input 
                                    required 
                                    type="text" 
                                    placeholder="e.g. Structural Blueprint"
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newDoc.title}
                                    onChange={(e) => setNewDoc({...newDoc, title: e.target.value})}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Document Type</label>
                                <input 
                                    disabled 
                                    type="text" 
                                    className="w-full p-3 border border-slate-100 bg-slate-50 text-slate-400 rounded-xl outline-none cursor-not-allowed"
                                    value={newDoc.document_type}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">External URL</label>
                                <input 
                                    required 
                                    type="url" 
                                    placeholder="https://example.com/file.pdf"
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newDoc.url}
                                    onChange={(e) => setNewDoc({...newDoc, url: e.target.value})}
                                />
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button 
                                    type="button" 
                                    onClick={() => setIsDocModalOpen(false)}
                                    className="flex-1 px-4 py-3 text-slate-600 font-semibold hover:bg-slate-50 rounded-xl transition"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 shadow-lg shadow-blue-200 transition"
                                >
                                    Save Document
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {isPhotoModalOpen && (
                <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-800">New Project Photo</h2>
                                <p className="text-slate-500 text-sm">Share progress or upload a photo link.</p>
                            </div>
                            <button onClick={() => setIsPhotoModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>

                        <form onSubmit={handlePhotoSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Caption / Description</label>
                                <textarea 
                                    required 
                                    placeholder="What happened on site today?"
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none h-24"
                                    value={newPhoto.caption}
                                    onChange={(e) => setNewPhoto({...newPhoto, caption: e.target.value})}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Photo / Link URL</label>
                                <input 
                                    type="url" 
                                    placeholder="https://example.com/photo.jpg"
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={newPhoto.url}
                                    onChange={(e) => setNewPhoto({...newPhoto, url: e.target.value})}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-slate-700 mb-1">Category</label>
                                <select 
                                    className="w-full p-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                    value={newPhoto.photo_category}
                                    onChange={(e) => setNewPhoto({...newPhoto, photo_category: e.target.value})}
                                >
                                    <option value="Progress">Progress Update</option>
                                    <option value="Inspection">Inspection</option>
                                    <option value="Issue">Issue Reported</option>
                                    <option value="Milestone">Milestone Reached</option>
                                </select>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button 
                                    type="button" 
                                    onClick={() => setIsPhotoModalOpen(false)}
                                    className="flex-1 px-4 py-3 text-slate-600 font-semibold hover:bg-slate-50 rounded-xl transition"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 shadow-lg shadow-blue-200 transition"
                                >
                                    Post Photo
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

// --- Sub-Components (You can later move these to their own files) ---

function UpdatesTab({ user, onOpenModal, photos }) {
    return (
        <div className="space-y-8">
            <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold text-slate-800">Progress Feed</h3>
                <div className = "flex gap-5">
                    <button onClick = {onOpenModal} className={`bg-blue-600 text-white px-4 py-2 rounded-lg text-sm ${user.role == "Client" ? 'hidden ' : ''}font-semibold hover:bg-blue-700 transition`}>
                    + Add Photo
                    </button>
                    <button className={`bg-blue-600 text-white px-4 py-2 rounded-lg text-sm ${user.role == "Client" ? 'hidden ' : ''}font-semibold hover:bg-blue-700 transition`}>
                    + Add Update
                    </button>
                </div>
                
            </div>


            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {photos.length === 0 ? (
                    <div className="col-span-full py-12 text-center bg-slate-100 rounded-3xl border-2 border-dashed border-slate-200 text-slate-400 font-medium">
                        No photos uploaded yet.
                    </div>
                ) : (
                    photos.map((photo) => (
                        <div 
                            key={photo.update_id} 
                            className="group relative overflow-hidden rounded-2xl bg-slate-200 shadow-sm transition-all hover:shadow-xl"
                        >
                            {/* Image Wrapper with fixed aspect ratio */}
                            <div className="aspect-square w-full">
                                <img 
                                    src={photo.url} 
                                    alt={photo.caption} 
                                    className="h-full w-full object-cover"
                                />
                            </div>

                            {/* Overlay that appears on hover */}
                            <a
                            href = {photo.url}
                            target="_blank"
                            rel="noopener noreferrer" 
                            className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                                <span className="text-md font-bold uppercase tracking-widest text-blue-400 mb-1">
                                    {photo.photo_category}
                                </span>
                                <p className="text-white text-sm font-medium line-clamp-2">
                                    {photo.caption}
                                </p>
                            </a>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

function DocumentsTab( {documents, user, onOpenModal, handleDelete}) {
    return (
        <div className="space-y-4">
            <div className = "flex justify-between">
            <h3 className="text-xl font-bold text-slate-800 mb-6">Project Documentation</h3>
            <button 
            onClick = {onOpenModal}
            className={`bg-blue-600 text-white px-4 py-2 rounded-lg text-sm ${user.role == "Client" ? 'hidden ' : ''} font-semibold hover:bg-blue-700 transition`}>
                    + Add Document
                </button>
            </div>
            <div className="grid gap-3">
                {documents.length === 0 ? (
                    <h1>No Documents at the moment.</h1>
                )
                : (
                    documents.map((doc) => (
                        <a
                            href = {doc.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            key={doc.document_id}
                        >
                    
                            <div className="flex items-center justify-between p-4 bg-white rounded-2xl border border-slate-200 shadow-sm hover:border-blue-400 hover:shadow-md transition-all duration-200">
                                <div className="flex items-center gap-4">
                                    {/* File Icon Box */}
                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
                                        </svg>
                                    </div>

                                    {/* Text Content */}
                                    <div>
                                        <div className = "flex row gap-3">
                                            <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">
                                                {doc.title}
                                            </h3>
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
                                            </svg>
                                        </div>
                                        
                                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                                            {doc.document_type || 'PDF'} Document
                                        </p>
                                    </div>
                                </div>

                                {/* "External Link" Icon */}
                                <div className="text-slate-300 flex row gap-10 group-hover:text-blue-500 transition-colors mr-2">
                                    <button className = {`bg-black/20 hover:bg-red-400 duration-150 px-2 py-2 rounded-xl z-5 text-black hover:cursor-pointer ${user.role === "Client" ? 'hidden' : ''}`} onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            handleDelete(doc.document_id);
                                        }}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash-icon lucide-trash"><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                                        </button>
                                </div>
                            </div>
                        </a>
                    ))
                )}
            </div>
        </div>
    );
}

function MessagesTab({ project, user }) {
    return (
        <div className="flex flex-col h-[400px]">
            <div className="flex-grow bg-slate-50 rounded-2xl p-6 mb-4 overflow-y-auto border border-slate-100">
                <div className="text-center text-slate-400 text-sm italic">
                    This is the start of your secure chat regarding {project.title}.
                </div>
            </div>
            <div className="flex gap-2">
                <input type="text" placeholder="Type a message..." className="flex-grow p-3 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500" />
                <button className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-700 transition">Send</button>
            </div>
        </div>
    );
}