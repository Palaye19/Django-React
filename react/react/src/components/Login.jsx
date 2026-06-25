import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const Login = () => {
  const [loginValue, setLoginValue] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    try {
      const response = await fetch('http://localhost:8000/api/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          login: loginValue,
          password,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.detail || 'Identifiants incorrects.')
        return
      }

      localStorage.setItem('isAuthenticated', 'true')
      localStorage.setItem('username', data.username)

      if (!data.is_admin) {
        localStorage.setItem('isAdmin', 'false')
        navigate('/dashboard-user')
        return
      }

      localStorage.setItem('isAdmin', 'true')
      navigate('/dashboard')
    } catch (err) {
      console.error(err)
      setError('Impossible de contacter le serveur. Vérifiez que le backend Django tourne.')
    }
  }

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="bg-white text-gray-500 max-w-96 mx-4 md:p-6 p-4 text-left text-sm rounded-xl shadow-[0px_0px_10px_0px] shadow-black/10">
        <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">Page de connexion</h2>

        {error && <div className="mb-4 rounded bg-red-100 px-4 py-2 text-red-700">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input value={loginValue} onChange={(e) => setLoginValue(e.target.value)} className="w-full bg-transparent border my-3 border-gray-500/30 outline-none rounded-full py-2.5 px-4" type="text" placeholder="Email ou nom d'utilisateur" required />
          <input value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent border mt-1 border-gray-500/30 outline-none rounded-full py-2.5 px-4" type="password" placeholder="Entrez votre mot de passe" required />
          <div className="text-right py-4">
            <a className="text-blue-600 underline" href="#">Mot de passe oublié?</a>
          </div>
          <button type="submit" className="w-full mb-3 bg-indigo-500 py-2.5 rounded-full text-white">Se connecter</button>
        </form>

        <p className="text-center mt-4">Vous n'avez pas de compte? <a href="/register" className="text-blue-500 underline">S'inscrire</a></p>
        <button type="button" className="w-full flex items-center gap-2 justify-center mt-5 bg-black py-2.5 rounded-full text-white">
          <img className="h-4 w-4" src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/login/appleLogo.png" alt="appleLogo" />
          Se connecter avec Apple
        </button>
        <button type="button" className="w-full flex items-center gap-2 justify-center my-3 bg-white border border-gray-500/30 py-2.5 rounded-full text-gray-800">
          <img className="h-4 w-4" src="https://raw.githubusercontent.com/prebuiltui/prebuiltui/main/assets/login/googleFavicon.png" alt="googleFavicon" />
          Se connecter avec Google
        </button>
      </div>
    </div>
  )
}

export default Login;
