import { HashRouter, Route, Routes, Link } from 'react-router';
import { AuthProvider, useAuth } from './lib/auth';
import { ToastProvider, Spinner, Empty } from './components/ui';
import Layout from './components/Layout';
import CommandPalette from './components/CommandPalette';
import Login from './pages/Login';
import Home from './pages/Home';
import Guides from './pages/Guides';
import GuideView from './pages/GuideView';
import GuideEditor from './pages/GuideEditor';
import Resources from './pages/Resources';
import Links from './pages/Links';
import Codes from './pages/Codes';
import Diagnostic from './pages/Diagnostic';
import { Compass } from 'lucide-react';

function Gate() {
	const { session, loading } = useAuth();
	if (loading) return <Spinner />;
	if (!session) return <Login />;
	return (
		<Layout>
			<CommandPalette />
			<Routes>
				<Route index element={<Home />} />
				<Route path="guides" element={<Guides />} />
				<Route path="guides/nouveau" element={<GuideEditor />} />
				<Route path="guides/:slug" element={<GuideView />} />
				<Route path="guides/:slug/modifier" element={<GuideEditor />} />
				<Route path="outils" element={<Resources />} />
				<Route path="liens" element={<Links />} />
				<Route path="codes" element={<Codes />} />
				<Route path="diagnostic" element={<Diagnostic />} />
				<Route
					path="*"
					element={<Empty icon={<Compass size={24} />} title="Page introuvable" text="Ce lien ne mène nulle part." action={<Link to="/" className="btn-primary">Accueil</Link>} />}
				/>
			</Routes>
		</Layout>
	);
}

export default function App() {
	return (
		<HashRouter>
			<AuthProvider>
				<ToastProvider>
					<Gate />
				</ToastProvider>
			</AuthProvider>
		</HashRouter>
	);
}
