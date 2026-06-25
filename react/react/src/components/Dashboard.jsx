import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';

const Dashboard = () => {
    const navigate = useNavigate();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [members, setMembers] = useState([]);
    const [memberError, setMemberError] = useState('');
    const [uploadMessage, setUploadMessage] = useState('');

    const [isMemberUploadModalOpen, setIsMemberUploadModalOpen] = useState(false);
    const [selectedMember, setSelectedMember] = useState(null);
    const [memberUploadMessage, setMemberUploadMessage] = useState('');
    const [memberUploadData, setMemberUploadData] = useState({
        title: '',
        description: '',
        file: null,
    });

    const [newMember, setNewMember] = useState({
        username: '',
        email: '',
        prenom: '',
        nom: '',
        telephone: '',
        adresse: '',
        date_naiss: '',
        password: 'Password123',
    });

    const [uploadData, setUploadData] = useState({
        title: '',
        description: '',
        file: null,
        is_shared: true,
    });

    useEffect(() => {
        const isAdmin = localStorage.getItem('isAdmin')
        if (isAdmin !== 'true') {
            navigate('/login')
            return
        }

        const loadMembers = async () => {
            try {
                const response = await fetch('http://localhost:8000/api/users/', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                });
                const data = await response.json();
                if (!response.ok) {
                    setMemberError(data.detail || 'Impossible de charger les membres.');
                    return;
                }
                setMembers(data.members || []);
            } catch (error) {
                console.error(error);
                setMemberError('Impossible de charger les membres.');
            }
        };

        loadMembers();
    }, [navigate])

    const handleAddMember = async (e) => {
        e.preventDefault();
        setMemberError('');

        const memberPayload = {
            username: newMember.username || newMember.email.split('@')[0],
            email: newMember.email,
            password: newMember.password,
            prenom: newMember.prenom || newMember.username || newMember.email.split('@')[0],
            nom: newMember.nom,
            telephone: newMember.telephone,
            adresse: newMember.adresse,
            date_naiss: newMember.date_naiss,
            is_staff: false,
        };

        try {
            const response = await fetch('http://localhost:8000/api/users/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(memberPayload),
            });
            const data = await response.json();
            if (!response.ok) {
                setMemberError(data.detail || 'Impossible de créer le membre.');
                return;
            }
            setMembers([...members, {
                id: data.id,
                user_id: data.user_id,
                username: data.username,
                email: data.email,
                prenom: data.prenom,
                nom: data.nom,
                telephone: data.telephone,
                adresse: data.adresse,
                date_naiss: data.date_naiss,
                is_staff: data.is_staff || false,
            }]);
            setIsModalOpen(false);
            setNewMember({
                username: '',
                email: '',
                prenom: '',
                nom: '',
                telephone: '',
                adresse: '',
                date_naiss: '',
                password: 'Password123',
            });
        } catch (error) {
            console.error(error);
            setMemberError('Impossible de créer le membre.');
        }
    };

    const handleUploadDocument = async (e) => {
        e.preventDefault();
        setUploadMessage('');

        if (!uploadData.title || !uploadData.file) {
            setUploadMessage('Le titre et le fichier sont requis.');
            return;
        }

        const formData = new FormData();
        formData.append('title', uploadData.title);
        formData.append('description', uploadData.description);
        formData.append('is_shared', uploadData.is_shared ? 'true' : 'false');
        formData.append('file', uploadData.file);

        try {
            const response = await fetch('http://localhost:8000/api/documents/', {
                method: 'POST',
                credentials: 'include',
                body: formData,
            });
            const data = await response.json();
            if (!response.ok) {
                setUploadMessage(data.detail || 'Impossible de téléverser le fichier.');
                return;
            }
            setUploadMessage('Fichier uploadé avec succès !');
            setUploadData({ title: '', description: '', file: null, is_shared: true });
            setIsUploadModalOpen(false);
        } catch (error) {
            console.error(error);
            setUploadMessage('Impossible de téléverser le fichier.');
        }
    };

    const handleOpenMemberUploadModal = (member) => {
        setSelectedMember(member);
        setMemberUploadData({ title: '', description: '', file: null });
        setMemberUploadMessage('');
        setIsMemberUploadModalOpen(true);
    };

    const handleMemberUploadDocument = async (e) => {
        e.preventDefault();
        setMemberUploadMessage('');

        if (!selectedMember || !selectedMember.user_id) {
            setMemberUploadMessage("Erreur : Ce membre n'a pas de compte utilisateur lié.");
            return;
        }

        if (!memberUploadData.title || !memberUploadData.file) {
            setMemberUploadMessage('Le titre et le fichier sont requis.');
            return;
        }

        const formData = new FormData();
        formData.append('title', memberUploadData.title);
        formData.append('description', memberUploadData.description);
        formData.append('shared_with', selectedMember.user_id);
        formData.append('is_shared', 'false');
        formData.append('file', memberUploadData.file);

        try {
            const response = await fetch('http://localhost:8000/api/documents/', {
                method: 'POST',
                credentials: 'include',
                body: formData,
            });
            const data = await response.json();
            if (!response.ok) {
                setMemberUploadMessage(data.detail || 'Impossible de téléverser le fichier.');
                return;
            }
            setMemberUploadMessage('Fichier uploadé avec succès pour ce membre !');
            setTimeout(() => {
                setIsMemberUploadModalOpen(false);
                setSelectedMember(null);
                setMemberUploadData({ title: '', description: '', file: null });
            }, 1500);
        } catch (error) {
            console.error(error);
            setMemberUploadMessage('Impossible de téléverser le fichier.');
        }
    };

    const handleDeleteMember = async (userId) => {
        if (!window.confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur et son profil membre ? Cette action est irréversible.")) {
            return;
        }

        setMemberError('');
        try {
            const response = await fetch(`http://localhost:8000/api/users/?user_id=${userId}`, {
                method: 'DELETE',
                credentials: 'include',
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                setMemberError(data.detail || "Impossible de supprimer l'utilisateur.");
                return;
            }
            
            // Remove from local members state
            setMembers(members.filter(m => m.user_id !== userId));
        } catch (error) {
            console.error(error);
            setMemberError("Impossible de supprimer l'utilisateur.");
        }
    };

    return (
        <div className="flex h-screen bg-white">
            {/* Sidebar */}
            <aside className={`${isSidebarOpen ? 'w-64' : 'w-20'} bg-gray-50 border-r border-gray-200 transition-all duration-300 flex flex-col`}>
                {/* Logo */}
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold">L</span>
                        </div>
                        {isSidebarOpen && <span className="text-gray-900 font-bold text-xl">ISEP</span>}
                    </div>
                    <button 
                        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                        className="text-gray-600 hover:text-gray-900"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                        </svg>
                    </button>
                </div>

                {/* Navigation Items - Simplifiés */}
                <nav className="flex-1 overflow-y-auto py-4">
                    {[
                        { icon: "M3 12h18M3 6h18M3 18h18", label: "Dashboard" },
                        { icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z", label: "Filieres" },
                    ].map((item, index) => (
                        <Link
                            key={index}
                            to="#"
                            className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-200 hover:text-gray-900 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                            </svg>
                            {isSidebarOpen && <span>{item.label}</span>}
                        </Link>
                    ))}
                </nav>

                {/* Profil Utilisateur - Modifié */}
                <div className="p-4 border-t border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center">
                            <span className="text-white text-sm font-medium">AS</span>
                        </div>
                        {isSidebarOpen && (
                            <div className="flex-1">
                                <p className="text-gray-900 text-sm font-medium">Abdoulaye SAMBA</p>
                                <p className="text-gray-600 text-xs">a.samba@gmail.com</p>
                            </div>
                        )}
                    </div>
                    <button 
                        onClick={() => {
                            localStorage.removeItem('isAuthenticated')
                            localStorage.removeItem('isAdmin')
                            localStorage.removeItem('username')
                            navigate('/login')
                        }}
                        className="w-full mt-3 py-2 px-4 bg-red-600 hover:bg-red-500 text-white rounded-lg transition"
                    >
                        Deconnexion
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto">
                {/* Header */}
                <header className="bg-white border-b border-gray-200 px-6 py-4">
                    <div className="flex items-center justify-between">
                        <h1 className="text-gray-900 text-2xl font-semibold">Dashboard</h1>
                        <div className="flex items-center gap-4">
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition transform hover:scale-105"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Ajouter Membre
                            </button>
                        </div>
                    </div>
                </header>

                {/* Dashboard Content */}
                <div className="p-6">
                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                        {[
                            { title: "Total Membres", value: members.length, change: "+12%", color: "bg-indigo-600" },
                            { title: "Membres Actifs", value: members.filter(m => m.status === 'Active').length, change: "+8%", color: "bg-green-600" },
                            { title: "Administrateurs", value: members.filter(m => m.role === 'Admin').length, change: "+3%", color: "bg-blue-600" },
                            { title: "Invitations", value: "3", change: "+15%", color: "bg-purple-600" }
                        ].map((stat, index) => (
                            <div key={index} className="bg-white rounded-xl border border-gray-200 p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-600 text-sm">{stat.title}</p>
                                        <p className="text-gray-900 text-2xl font-bold mt-2">{stat.value}</p>
                                        <p className="text-green-600 text-xs mt-2">{stat.change} from last month</p>
                                    </div>
                                    <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Members Table */}
                    <div className="bg-white rounded-xl border border-gray-200 p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-gray-900 text-lg font-semibold">Liste des Membres</h2>
                            <button 
                                onClick={() => setIsModalOpen(true)}
                                className="flex items-center gap-2 px-3 py-1.5 bg-indigo-100 text-indigo-600 rounded-lg hover:bg-indigo-200 transition"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Nouveau Membre
                            </button>
                        </div>
                        {memberError && <div className="mb-4 rounded bg-red-100 px-4 py-2 text-red-700">{memberError}</div>}
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-gray-200">
                                        <th className="text-left py-3 text-gray-700 font-medium">Nom</th>
                                        <th className="text-left py-3 text-gray-700 font-medium">Email</th>
                                        <th className="text-left py-3 text-gray-700 font-medium">Téléphone</th>
                                        <th className="text-left py-3 text-gray-700 font-medium">Adresse</th>
                                        <th className="text-left py-3 text-gray-700 font-medium">Date de naissance</th>
                                        <th className="text-left py-3 text-gray-700 font-medium">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {members.map((member) => (
                                        <tr key={member.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                                            <td className="py-3 text-gray-900">{member.prenom} {member.nom}</td>
                                            <td className="py-3 text-gray-600">{member.email}</td>
                                            <td className="py-3 text-gray-600">{member.telephone || '-'}</td>
                                            <td className="py-3 text-gray-600">{member.adresse || '-'}</td>
                                            <td className="py-3 text-gray-600">{member.date_naiss || '-'}</td>
                                            <td className="py-3">
                                                <div className="flex items-center gap-2">
                                                    {member.user_id ? (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenMemberUploadModal(member)}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white rounded-lg text-xs font-semibold transition shadow-md shadow-green-600/10 hover:shadow-green-600/20 active:scale-95 cursor-pointer"
                                                            >
                                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5-5 5 5M12 5v12" />
                                                                </svg>
                                                                Uploader
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteMember(member.user_id)}
                                                                className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-semibold transition shadow-md shadow-red-600/10 hover:shadow-red-600/20 active:scale-95 cursor-pointer"
                                                            >
                                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                </svg>
                                                                Supprimer
                                                            </button>
                                                        </>
                                                    ) : (
                                                        <span className="text-gray-400 text-xs font-medium italic">Pas de compte</span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </main>

            {/* Modal Ajouter Membre */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl w-full max-w-lg p-6 border border-gray-200">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-gray-900 text-xl font-semibold">Ajouter un membre</h2>
                            <button 
                                onClick={() => setIsModalOpen(false)}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleAddMember}>
                            <div className="grid grid-cols-1 gap-4">
                                <div>
                                    <label className="text-gray-700 text-sm block mb-2">Nom d'utilisateur</label>
                                    <input 
                                        type="text"
                                        value={newMember.username}
                                        onChange={(e) => setNewMember({...newMember, username: e.target.value})}
                                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        placeholder="ex: samba123"
                                    />
                                </div>
                                <div>
                                    <label className="text-gray-700 text-sm block mb-2">Email</label>
                                    <input 
                                        type="email"
                                        value={newMember.email}
                                        onChange={(e) => setNewMember({...newMember, email: e.target.value})}
                                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        required
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-gray-700 text-sm block mb-2">Prénom</label>
                                        <input 
                                            type="text"
                                            value={newMember.prenom}
                                            onChange={(e) => setNewMember({...newMember, prenom: e.target.value})}
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-gray-700 text-sm block mb-2">Nom</label>
                                        <input 
                                            type="text"
                                            value={newMember.nom}
                                            onChange={(e) => setNewMember({...newMember, nom: e.target.value})}
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-gray-700 text-sm block mb-2">Téléphone</label>
                                        <input 
                                            type="tel"
                                            value={newMember.telephone}
                                            onChange={(e) => setNewMember({...newMember, telephone: e.target.value})}
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-gray-700 text-sm block mb-2">Date de naissance</label>
                                        <input 
                                            type="date"
                                            value={newMember.date_naiss}
                                            onChange={(e) => setNewMember({...newMember, date_naiss: e.target.value})}
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-gray-700 text-sm block mb-2">Adresse</label>
                                    <input 
                                        type="text"
                                        value={newMember.adresse}
                                        onChange={(e) => setNewMember({...newMember, adresse: e.target.value})}
                                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-gray-700 text-sm block mb-2">Mot de passe</label>
                                    <input 
                                        type="password"
                                        value={newMember.password}
                                        onChange={(e) => setNewMember({...newMember, password: e.target.value})}
                                        className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 mt-6">
                                <button 
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                                >
                                    Annuler
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 transition"
                                >
                                    Ajouter
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Upload Fichier */}
            {isUploadModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl w-full max-w-lg p-6 border border-gray-200">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-gray-900 text-xl font-semibold">Uploader un fichier</h2>
                            <button 
                                onClick={() => setIsUploadModalOpen(false)}
                                className="text-gray-600 hover:text-gray-900"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleUploadDocument}>
                            <div className="mb-4">
                                <label className="text-gray-700 text-sm block mb-2">Titre</label>
                                <input
                                    type="text"
                                    value={uploadData.title}
                                    onChange={(e) => setUploadData({...uploadData, title: e.target.value})}
                                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                    required
                                />
                            </div>
                            <div className="mb-4">
                                <label className="text-gray-700 text-sm block mb-2">Description</label>
                                <textarea
                                    value={uploadData.description}
                                    onChange={(e) => setUploadData({...uploadData, description: e.target.value})}
                                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                    rows={4}
                                />
                            </div>
                            <div className="mb-4">
                                <label className="text-gray-700 text-sm block mb-2">Fichier</label>
                                <input
                                    type="file"
                                    onChange={(e) => setUploadData({...uploadData, file: e.target.files?.[0] || null})}
                                    className="w-full text-sm text-gray-600"
                                    required
                                />
                            </div>
                            <div className="flex items-center gap-2 mb-6">
                                <input
                                    id="is_shared"
                                    type="checkbox"
                                    checked={uploadData.is_shared}
                                    onChange={(e) => setUploadData({...uploadData, is_shared: e.target.checked})}
                                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                                />
                                <label htmlFor="is_shared" className="text-gray-700 text-sm">Partager le fichier</label>
                            </div>
                            {uploadMessage && <div className="mb-4 rounded bg-green-100 px-4 py-2 text-green-700">{uploadMessage}</div>}
                            <div className="flex gap-3">
                                <button 
                                    type="button"
                                    onClick={() => setIsUploadModalOpen(false)}
                                    className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                                >
                                    Annuler
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-500 transition"
                                >
                                    Uploader
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Upload Fichier pour un Membre Spécifique */}
            {isMemberUploadModalOpen && selectedMember && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl w-full max-w-lg p-6 border border-gray-200 shadow-2xl">
                        <div className="flex justify-between items-center mb-4">
                            <div>
                                <h2 className="text-gray-900 text-xl font-bold">Uploader pour un membre</h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    Destinataire : <span className="font-semibold text-indigo-600">{selectedMember.prenom} {selectedMember.nom}</span>
                                </p>
                            </div>
                            <button 
                                onClick={() => setIsMemberUploadModalOpen(false)}
                                className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        <form onSubmit={handleMemberUploadDocument} className="space-y-4">
                            <div>
                                <label className="text-gray-700 text-sm font-medium block mb-1.5">Titre du document</label>
                                <input
                                    type="text"
                                    value={memberUploadData.title}
                                    onChange={(e) => setMemberUploadData({...memberUploadData, title: e.target.value})}
                                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                                    placeholder="ex: Fiche de note, Contrat..."
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-gray-700 text-sm font-medium block mb-1.5">Description (Optionnelle)</label>
                                <textarea
                                    value={memberUploadData.description}
                                    onChange={(e) => setMemberUploadData({...memberUploadData, description: e.target.value})}
                                    className="w-full bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 text-gray-900 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                                    rows={3}
                                    placeholder="Ajouter des précisions sur le fichier..."
                                />
                            </div>
                            <div>
                                <label className="text-gray-700 text-sm font-medium block mb-1.5">Fichier</label>
                                <div className="border-2 border-dashed border-gray-300 hover:border-indigo-500 rounded-xl p-6 text-center cursor-pointer transition bg-gray-50/50 hover:bg-indigo-50/10 relative">
                                    <input
                                        type="file"
                                        onChange={(e) => setMemberUploadData({...memberUploadData, file: e.target.files?.[0] || null})}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        required
                                    />
                                    <div className="flex flex-col items-center justify-center space-y-2">
                                        <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                        </svg>
                                        <p className="text-sm text-gray-600 font-medium">
                                            {memberUploadData.file ? memberUploadData.file.name : "Cliquez ou glissez un fichier pour le charger"}
                                        </p>
                                        <p className="text-xs text-gray-400">Tous types de fichiers acceptés</p>
                                    </div>
                                </div>
                            </div>
                            
                            {memberUploadMessage && (
                                <div className={`p-3 rounded-lg text-sm font-medium ${memberUploadMessage.includes('succès') ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                                    {memberUploadMessage}
                                </div>
                            )}
                            
                            <div className="flex gap-3 pt-2">
                                <button 
                                    type="button"
                                    onClick={() => setIsMemberUploadModalOpen(false)}
                                    className="flex-1 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition"
                                >
                                    Annuler
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-medium transition shadow-lg shadow-indigo-600/25"
                                >
                                    Uploader le fichier
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;