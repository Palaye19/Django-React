import { useNavigate } from 'react-router-dom';
import { useState, useEffect, useCallback } from 'react';

const Dashboard_User = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('profile');
    
    // Profile state
    const [profile, setProfile] = useState({
        prenom: '',
        nom: '',
        email: '',
        telephone: '',
        adresse: '',
        date_naiss: '',
    });
    const [profileError, setProfileError] = useState('');
    const [profileSuccess, setProfileSuccess] = useState('');
    const [isEditingProfile, setIsEditingProfile] = useState(false);

    // Documents state
    const [documents, setDocuments] = useState([]);
    const [docsError, setDocsError] = useState('');

    // Load data on component mount
    useEffect(() => {
        const isAdmin = localStorage.getItem('isAdmin');
        
        if (isAdmin === 'true') {
            navigate('/dashboard');
            return;
        }
        
        if (isAdmin !== 'false') {
            navigate('/login');
            return;
        }

        // Fetch profile
        const loadProfile = async () => {
            try {
                const response = await fetch('http://localhost:8000/api/profile/', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                });

                if (!response.ok) {
                    setProfileError('Erreur lors de la récupération du profil.');
                    return;
                }

                const data = await response.json();
                setProfile(data);
            } catch (err) {
                console.error(err);
                setProfileError('Impossible de charger le profil.');
            }
        };

        // Fetch documents
        const loadDocuments = async () => {
            try {
                const response = await fetch('http://localhost:8000/api/documents/', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    credentials: 'include',
                });

                if (!response.ok) {
                    setDocsError('Erreur lors de la récupération des documents.');
                    return;
                }

                const data = await response.json();
                setDocuments(data.documents);
            } catch (err) {
                console.error(err);
                setDocsError('Impossible de charger les documents.');
            }
        };

        loadProfile();
        loadDocuments();
    }, [navigate]);

    // Fetch profile function for manual refresh
    const fetchProfile = useCallback(async () => {
        try {
            const response = await fetch('http://localhost:8000/api/profile/', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            });

            if (!response.ok) {
                setProfileError('Erreur lors de la récupération du profil.');
                return;
            }

            const data = await response.json();
            setProfile(data);
        } catch (err) {
            console.error(err);
            setProfileError('Impossible de charger le profil.');
        }
    }, []);

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfile(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileError('');
        setProfileSuccess('');

        try {
            const response = await fetch('http://localhost:8000/api/profile/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
                body: JSON.stringify(profile),
            });

            if (!response.ok) {
                const data = await response.json();
                setProfileError(data.detail || 'Erreur lors de la mise à jour.');
                return;
            }

            setProfileSuccess('Profil mis à jour avec succès.');
            setIsEditingProfile(false);
        } catch (err) {
            console.error(err);
            setProfileError('Impossible de contacter le serveur.');
        }
    };

    const handleLogout = async () => {
        try {
            await fetch('http://localhost:8000/api/logout/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                credentials: 'include',
            });

            localStorage.removeItem('isAuthenticated');
            localStorage.removeItem('isAdmin');
            localStorage.removeItem('username');
            navigate('/login');
        } catch (err) {
            console.error(err);
        }
    };

    const handleDownload = (docId) => {
        const downloadUrl = `http://localhost:8000/api/documents/${docId}/download/`;
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.click();
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                            <span className="text-white font-bold">L</span>
                        </div>
                        <span className="text-gray-900 font-bold text-xl">ISEP</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition"
                    >
                        Se déconnecter
                    </button>
                </div>
            </header>

            {/* Tabs */}
            <div className="border-b border-gray-200 bg-white">
                <div className="max-w-6xl mx-auto px-6 flex gap-8">
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`py-4 px-2 font-medium transition ${ activeTab === 'profile' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-600 hover:text-gray-900' }`}
                    >
                        Profil
                    </button>
                    <button
                        onClick={() => setActiveTab('documents')}
                        className={`py-4 px-2 font-medium transition ${ activeTab === 'documents' ? 'text-indigo-600 border-b-2 border-indigo-600' : 'text-gray-600 hover:text-gray-900' }`}
                    >
                        Mes Documents / Partagés
                    </button>
                </div>
            </div>

            {/* Content */}
            <main className="max-w-6xl mx-auto px-6 py-8">
                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Mon Profil</h2>

                        {profileError && <div className="mb-4 rounded bg-red-100 px-4 py-2 text-red-700">{profileError}</div>}
                        {profileSuccess && <div className="mb-4 rounded bg-green-100 px-4 py-2 text-green-700">{profileSuccess}</div>}

                        {!isEditingProfile ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-gray-600 text-sm">Prénom</label>
                                        <p className="text-gray-900 font-medium">{profile.prenom}</p>
                                    </div>
                                    <div>
                                        <label className="text-gray-600 text-sm">Nom</label>
                                        <p className="text-gray-900 font-medium">{profile.nom}</p>
                                    </div>
                                    <div>
                                        <label className="text-gray-600 text-sm">Email</label>
                                        <p className="text-gray-900 font-medium">{profile.email}</p>
                                    </div>
                                    <div>
                                        <label className="text-gray-600 text-sm">Téléphone</label>
                                        <p className="text-gray-900 font-medium">{profile.telephone || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="text-gray-600 text-sm">Adresse</label>
                                        <p className="text-gray-900 font-medium">{profile.adresse || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <label className="text-gray-600 text-sm">Date de naissance</label>
                                        <p className="text-gray-900 font-medium">{profile.date_naiss || 'N/A'}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsEditingProfile(true)}
                                    className="mt-6 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
                                >
                                    Modifier le profil
                                </button>
                            </div>
                        ) : (
                            <form onSubmit={handleProfileSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-gray-700 text-sm block mb-1">Prénom</label>
                                        <input
                                            type="text"
                                            name="prenom"
                                            value={profile.prenom}
                                            onChange={handleProfileChange}
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-gray-700 text-sm block mb-1">Nom</label>
                                        <input
                                            type="text"
                                            name="nom"
                                            value={profile.nom}
                                            onChange={handleProfileChange}
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="text-gray-700 text-sm block mb-1">Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={profile.email}
                                            disabled
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-gray-700 text-sm block mb-1">Téléphone</label>
                                        <input
                                            type="tel"
                                            name="telephone"
                                            value={profile.telephone}
                                            onChange={handleProfileChange}
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-gray-700 text-sm block mb-1">Adresse</label>
                                        <input
                                            type="text"
                                            name="adresse"
                                            value={profile.adresse}
                                            onChange={handleProfileChange}
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-gray-700 text-sm block mb-1">Date de naissance</label>
                                        <input
                                            type="date"
                                            name="date_naiss"
                                            value={profile.date_naiss}
                                            onChange={handleProfileChange}
                                            className="w-full bg-gray-50 border border-gray-300 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-2 mt-6">
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition"
                                    >
                                        Enregistrer
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsEditingProfile(false);
                                            fetchProfile();
                                        }}
                                        className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg transition"
                                    >
                                        Annuler
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}

                {/* Documents Tab */}
                {activeTab === 'documents' && (
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <h2 className="text-2xl font-semibold text-gray-900 mb-6">Mes Documents / Partagés</h2>

                        {docsError && <div className="mb-4 rounded bg-red-100 px-4 py-2 text-red-700">{docsError}</div>}

                 {(!documents || documents.length === 0) ? (
                     <p className="text-gray-600">Aucun document partagé pour le moment.</p>
                 ) : (
                     <div className="overflow-x-auto">
                         <table className="w-full">
                             <thead>
                                 <tr className="border-b border-gray-200">
                                     <th className="text-left py-3 text-gray-700 font-medium">Titre</th>
                                     <th className="text-left py-3 text-gray-700 font-medium">Description</th>
                                     <th className="text-left py-3 text-gray-700 font-medium">Date</th>
                                     <th className="text-left py-3 text-gray-700 font-medium">Actions</th>
                                 </tr>
                             </thead>
                             <tbody>
                                 {documents.map((doc) => (
                                     <tr key={doc.id} className="border-b border-gray-200 hover:bg-gray-50 transition">
                                         <td className="py-3 text-gray-900">{doc.title}</td>
                                         <td className="py-3 text-gray-600">{doc.description || '-'}</td>
                                         <td className="py-3 text-gray-600">{doc.created_at ? new Date(doc.created_at.replace(' ', 'T')).toLocaleDateString('fr-FR') : '-'}</td>
                                         <td className="py-3">
                                             <button
                                                 onClick={() => handleDownload(doc.id)}
                                                 className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded transition text-sm"
                                             >
                                                 Télécharger
                                             </button>
                                         </td>
                                     </tr>
                                 ))}
                             </tbody>
                         </table>
                     </div>
                 )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard_User;
