import { useEffect, useState } from 'react';
import { useInstitution } from '../../hooks/useInstitution';
import { supabase } from '../../lib/supabase';
import { AlertTriangle, Download } from 'lucide-react';

interface DelinquentStudent {
  studentId: string;
  studentName: string;
  email: string;
  totalDebt: number;
  invoiceCount: number;
  oldestDueDate: string;
}

export function DelinquencyReport() {
  const { institution } = useInstitution();
  const [delinquent, setDelinquent] = useState<DelinquentStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalDebt, setTotalDebt] = useState(0);

  useEffect(() => {
    if (institution) {
      loadDelinquency();
    }
  }, [institution]);

  const loadDelinquency = async () => {
    if (!institution) return;

    setLoading(true);
    try {
      const { data: invoices } = await supabase
        .from('invoices')
        .select('student_id, amount, due_date, students(id, name, email)')
        .eq('institution_id', institution.id)
        .in('status', ['pendente', 'vencida']);

      if (!invoices) {
        setLoading(false);
        return;
      }

      const delinquencyMap = new Map<string, DelinquentStudent>();

      invoices.forEach((invoice: any) => {
        const student = invoice.students;
        const key = student.id;

        if (!delinquencyMap.has(key)) {
          delinquencyMap.set(key, {
            studentId: student.id,
            studentName: student.name,
            email: student.email || '',
            totalDebt: 0,
            invoiceCount: 0,
            oldestDueDate: invoice.due_date,
          });
        }

        const current = delinquencyMap.get(key)!;
        current.totalDebt += Number(invoice.amount);
        current.invoiceCount += 1;
        if (invoice.due_date < current.oldestDueDate) {
          current.oldestDueDate = invoice.due_date;
        }
      });

      const delinquentList = Array.from(delinquencyMap.values()).sort(
        (a, b) => b.totalDebt - a.totalDebt
      );

      const total = delinquentList.reduce((sum, item) => sum + item.totalDebt, 0);

      setDelinquent(delinquentList);
      setTotalDebt(total);
    } finally {
      setLoading(false);
    }
  };

  const getDaysOverdue = (dueDate: string) => {
    const today = new Date();
    const due = new Date(dueDate + 'T00:00:00');
    const days = Math.floor((today.getTime() - due.getTime()) / (1000 * 60 * 60 * 24));
    return days > 0 ? days : 0;
  };

  const generateReport = () => {
    const csvContent = [
      ['Aluno', 'Email', 'Débito Total', 'Quantidade de Faturas', 'Vencimento Mais Antigo', 'Dias em Atraso'],
      ...delinquent.map(item => [
        item.studentName,
        item.email,
        `R$ ${item.totalDebt.toFixed(2)}`,
        item.invoiceCount,
        new Date(item.oldestDueDate + 'T00:00:00').toLocaleDateString('pt-BR'),
        getDaysOverdue(item.oldestDueDate),
      ]),
    ]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relatorio_inadimplencia_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  if (!institution) {
    return (
      <div className="text-center text-gray-600">
        Cadastre uma instituição primeiro
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Relatório de Inadimplência</h1>
        <p className="text-gray-600 mt-1">Alunos com faturas pendentes ou vencidas</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="bg-red-100 p-3 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
          <h3 className="text-gray-600 text-sm font-medium mb-1">Alunos em Atraso</h3>
          <p className="text-3xl font-bold text-gray-800">{delinquent.length}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-gray-600 text-sm font-medium mb-1">Débito Total</h3>
          <p className="text-3xl font-bold text-red-600">R$ {totalDebt.toFixed(2)}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-gray-600 text-sm font-medium mb-1">Débito Médio</h3>
          <p className="text-3xl font-bold text-gray-800">
            R$ {delinquent.length > 0 ? (totalDebt / delinquent.length).toFixed(2) : '0.00'}
          </p>
        </div>
      </div>

      {delinquent.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-12 text-center">
          <p className="text-gray-600">Nenhum aluno em atraso no momento</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 border-b flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-800">Alunos em Atraso</h2>
            <button
              onClick={generateReport}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <Download className="w-4 h-4" />
              <span>Exportar CSV</span>
            </button>
          </div>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Aluno
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Email
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Débito Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Faturas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Vencimento Mais Antigo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Dias em Atraso
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {delinquent.map((item) => (
                <tr key={item.studentId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="font-medium text-gray-900">{item.studentName}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {item.email || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="font-semibold text-red-600">
                      R$ {item.totalDebt.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {item.invoiceCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                    {new Date(item.oldestDueDate + 'T00:00:00').toLocaleDateString('pt-BR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-800">
                      {getDaysOverdue(item.oldestDueDate)} dias
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
