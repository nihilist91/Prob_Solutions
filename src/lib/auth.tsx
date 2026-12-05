import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './supabase';

type AuthState = {
	session: Session | null;
	isAdmin: boolean;
	loading: boolean;
	signOut: () => Promise<void>;
};

const Ctx = createContext<AuthState>({ session: null, isAdmin: false, loading: true, signOut: async () => {} });

export function AuthProvider({ children }: { children: ReactNode }) {
	const [session, setSession] = useState<Session | null>(null);
	const [isAdmin, setIsAdmin] = useState(false);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		supabase.auth.getSession().then(({ data }) => {
			setSession(data.session);
			setLoading(false);
		});
		const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
		return () => data.subscription.unsubscribe();
	}, []);

	useEffect(() => {
		if (!session) return setIsAdmin(false);
		supabase.rpc('is_admin').then(({ data }) => setIsAdmin(Boolean(data)));
	}, [session?.user.id]);

	return (
		<Ctx.Provider value={{ session, isAdmin, loading, signOut: async () => void (await supabase.auth.signOut()) }}>
			{children}
		</Ctx.Provider>
	);
}

export const useAuth = () => useContext(Ctx);
