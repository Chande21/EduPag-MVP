import { useEffect, useState } from 'react';
import { useInstitution } from '../../hooks/useInstitution';
import { useToast } from '../../contexts/ToastContext';
import { supabase } from '../../lib/supabase';
import { Users, FileText, DollarSign, AlertCircle, TrendingUp, Calendar } from 'lucide-react';

interface Stats {
  totalStudents: number;
  totalInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  totalRevenue: number;
  overdueCost: number;
}

export function Dashboard() {
  const { institution, loading, createInstitution } = useInstitution();
  const [stats, setStats] = useState<Stats>({
    totalStudents: 0,
    totalInvoices: 0,
    pendingInvoices: 0,
    totalRevenue: 0,
  });
  const [showInstitutionForm, setShowInstitutionForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    cnpj: '',
    phone: '',
    address: '',
  });

  useEffect(() => {
    if (institution) {
      loadStats();
    }
  }, [institution]);

  const loadStats = async () => {
    if (!institution) return;

    const [studentsRes, invoicesRes] = await Promise.all([
      supabase
        .from('students')
        .select('id', { count: 'exact' })
        .eq('institution_id', institution.id),
      supabase
        .from('invoices')
        .select('status, amount')
        .eq('institution_id', institution.id),
    ]);

    const totalStudents = studentsRes.count || 0;
    const invoices = invoicesRes.data || [];
    const totalInvoices = invoices.length;
    const pendingInvoices = invoices.filter(i => i.status === 'pendente').length;
    const totalRevenue = invoices
      .filter(i => i.status === 'paga')
      .reduce((sum, i) => sum + Number(i.amount), 0);

    setStats({ totalStudents, totalInvoices, pendingInvoices, totalRevenue });
  };

  const handleCreateInstitution = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createInstitution(formData);
      setShowInstitutionForm(false);
    } catch (err) {
      alert('Erro ao criar instituição');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!institution) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">
            Bem-vindo ao EduPag
          </h2>
          <p className="text-gray-600 mb-6">
            Para começar, você precisa cadastrar sua instituição de ensino.
          </p>

          {!showInstitutionForm ? (
            <button
              onClick={() => setShowInstitutionForm(true)}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
            >
              Cadastrar Instituição
            </button>
          ) : (
            <form onSubmit={handleCreateInstitution} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome da Instituição *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CNPJ
                </label>
                <input
                  type="text"
                  value={formData.cnpj}
                  onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Telefone
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Endereço
                </label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  Cadastrar
                </button>
                <button
                  type="button"
                  onClick={() => setShowInstitutionForm(false)}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancelar
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h1>
        <p className="text-gray-600">{institution.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-blue-100 p-3 rounded-lg">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total de Alunos</h3>
          <p className="text-3xl font-bold text-gray-800">{stats.totalStudents}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-green-100 p-3 rounded-lg">
              <FileText className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Total de Faturas</h3>
          <p className="text-3xl font-bold text-gray-800">{stats.totalInvoices}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-yellow-100 p-3 rounded-lg">
              <AlertCircle className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Faturas Pendentes</h3>
          <p className="text-3xl font-bold text-gray-800">{stats.pendingInvoices}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-purple-100 p-3 rounded-lg">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Receita Total</h3>
          <p className="text-3xl font-bold text-gray-800">
            R$ {stats.totalRevenue.toFixed(2)}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Início Rápido</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-2">Cadastrar Alunos</h3>
            <p className="text-gray-600 text-sm mb-3">
              Comece adicionando os alunos da sua instituição.
            </p>
          </div>
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="font-semibold text-gray-800 mb-2">Gerar Faturas</h3>
            <p className="text-gray-600 text-sm mb-3">
              Crie e gerencie as mensalidades dos seus alunos.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
