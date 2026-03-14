import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Institution } from '../types/database';
import { useAuth } from '../contexts/AuthContext';

export function useInstitution() {
  const { user } = useAuth();
  const [institution, setInstitution] = useState<Institution | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    loadInstitution();
  }, [user]);

  const loadInstitution = async () => {
    try {
      const { data, error } = await supabase
        .from('institutions')
        .select('*')
        .eq('user_id', user!.id)
        .maybeSingle();

      if (error) throw error;
      setInstitution(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar instituição');
    } finally {
      setLoading(false);
    }
  };

  const createInstitution = async (data: {
    name: string;
    email: string;
    cnpj?: string;
    phone?: string;
    address?: string;
  }) => {
    try {
      const { data: newInstitution, error } = await supabase
        .from('institutions')
        .insert({
          ...data,
          user_id: user!.id,
        })
        .select()
        .single();

      if (error) throw error;
      setInstitution(newInstitution);
      return newInstitution;
    } catch (err) {
      throw err;
    }
  };

  return { institution, loading, error, createInstitution, reload: loadInstitution };
}
