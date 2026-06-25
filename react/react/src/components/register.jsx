import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const Register = () => {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [prenom, setPrenom] = useState('')
  const [nom, setNom] = useState('')
  const [telephone, setTelephone] = useState('')
  const [adresse, setAdresse] = useState('')
  const [dateNaiss, setDateNaiss] = useState('')
  const [password, setPassword] = useState('')
  const [password2, setPassword2] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (password !== password2) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }

    try {
      const response = await fetch('http://localhost:8000/api/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          username,
          email,
          password,
          password2,
          prenom,
          nom,
          telephone,
          adresse,
          date_naiss: dateNaiss,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.detail || "Erreur lors de l'inscription.")
        return
      }

      setSuccess('Compte créé avec succès. Vous pouvez maintenant vous connecter.')
      setUsername('')
      setEmail('')
      setPassword('')
      setPassword2('')
      setTimeout(() => navigate('/login'), 1200)
    } catch (err) {
      console.error(err)
      setError('Impossible de contacter le serveur. Vérifiez que le backend Django tourne.')
    }
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white text-gray-500 w-full max-w-sm mx-4 md:p-6 p-4 py-8 text-left text-sm rounded-lg shadow-[0px_0px_10px_0px] shadow-black/10">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Inscription</h2>

        {error && <div className="mb-4 rounded bg-red-100 px-4 py-2 text-red-700">{error}</div>}
        {success && <div className="mb-4 rounded bg-green-100 px-4 py-2 text-green-700">{success}</div>}

        <input value={prenom} onChange={(e) => setPrenom(e.target.value)} className="w-full border mt-1 bg-indigo-500/5 mb-2 border-gray-500/10 outline-none rounded py-2.5 px-3" type="text" placeholder="Prénom" />
        <input value={nom} onChange={(e) => setNom(e.target.value)} className="w-full border mt-1 bg-indigo-500/5 mb-2 border-gray-500/10 outline-none rounded py-2.5 px-3" type="text" placeholder="Nom" />
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border mt-1 bg-indigo-500/5 mb-2 border-gray-500/10 outline-none rounded py-2.5 px-3" type="email" placeholder="Email" required />
        <input value={telephone} onChange={(e) => setTelephone(e.target.value)} className="w-full border mt-1 bg-indigo-500/5 mb-2 border-gray-500/10 outline-none rounded py-2.5 px-3" type="tel" placeholder="Téléphone" />
        <input value={adresse} onChange={(e) => setAdresse(e.target.value)} className="w-full border mt-1 bg-indigo-500/5 mb-2 border-gray-500/10 outline-none rounded py-2.5 px-3" type="text" placeholder="Adresse" />
        <input value={dateNaiss} onChange={(e) => setDateNaiss(e.target.value)} className="w-full border mt-1 bg-indigo-500/5 mb-2 border-gray-500/10 outline-none rounded py-2.5 px-3" type="date" placeholder="Date de naissance" />
        <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full border mt-1 bg-indigo-500/5 mb-2 border-gray-500/10 outline-none rounded py-2.5 px-3" type="text" placeholder="Nom d'utilisateur" required />
        <input value={password} onChange={(e) => setPassword(e.target.value)} className="w-full border mt-1 bg-indigo-500/5 mb-7 border-gray-500/10 outline-none rounded py-2.5 px-3" type="password" placeholder="Mot de passe" required />
        <input value={password2} onChange={(e) => setPassword2(e.target.value)} className="w-full border mt-1 bg-indigo-500/5 mb-7 border-gray-500/10 outline-none rounded py-2.5 px-3" type="password" placeholder="Confirmer le mot de passe" required />

        <button type="submit" className="w-full mb-3 bg-indigo-500 hover:bg-indigo-600 transition-all active:scale-95 py-2.5 rounded text-white font-medium">Créer compte</button>

        <p className="text-center mt-4">Vous avez déjà un compte ? <a href="/login" className="text-blue-500 underline">Se connecter</a></p>
      </form>
    </div>
  )
}

export default Register