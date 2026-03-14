/*
  # Criação do Esquema EduPag

  1. Novas Tabelas
    - `institutions` - Instituições de ensino
      - `id` (uuid, primary key)
      - `name` (text) - Nome da instituição
      - `cnpj` (text) - CNPJ da instituição
      - `email` (text) - Email de contato
      - `phone` (text) - Telefone
      - `address` (text) - Endereço
      - `user_id` (uuid) - Responsável pela instituição
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `students` - Alunos
      - `id` (uuid, primary key)
      - `institution_id` (uuid, foreign key)
      - `name` (text) - Nome completo do aluno
      - `email` (text) - Email do aluno
      - `cpf` (text) - CPF do aluno
      - `phone` (text) - Telefone
      - `enrollment_number` (text) - Matrícula
      - `course` (text) - Curso
      - `status` (text) - Status (ativo, inativo)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `invoices` - Faturas/Mensalidades
      - `id` (uuid, primary key)
      - `student_id` (uuid, foreign key)
      - `institution_id` (uuid, foreign key)
      - `amount` (decimal) - Valor
      - `due_date` (date) - Data de vencimento
      - `payment_date` (date) - Data de pagamento
      - `status` (text) - Status (pendente, paga, vencida, cancelada)
      - `description` (text) - Descrição
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

  2. Segurança
    - Habilitar RLS em todas as tabelas
    - Políticas para acesso baseado no usuário autenticado
*/

CREATE TABLE IF NOT EXISTS institutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  cnpj text,
  email text NOT NULL,
  phone text,
  address text,
  user_id uuid REFERENCES auth.users(id) NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id uuid REFERENCES institutions(id) ON DELETE CASCADE NOT NULL,
  name text NOT NULL,
  email text,
  cpf text,
  phone text,
  enrollment_number text,
  course text,
  status text DEFAULT 'ativo',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid REFERENCES students(id) ON DELETE CASCADE NOT NULL,
  institution_id uuid REFERENCES institutions(id) ON DELETE CASCADE NOT NULL,
  amount decimal(10, 2) NOT NULL DEFAULT 0,
  due_date date NOT NULL,
  payment_date date,
  status text DEFAULT 'pendente',
  description text DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE institutions ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem visualizar suas próprias instituições"
  ON institutions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem criar suas próprias instituições"
  ON institutions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem atualizar suas próprias instituições"
  ON institutions FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Usuários podem deletar suas próprias instituições"
  ON institutions FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Usuários podem visualizar alunos de suas instituições"
  ON students FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = students.institution_id
      AND institutions.user_id = auth.uid()
    )
  );

CREATE POLICY "Usuários podem criar alunos em suas instituições"
  ON students FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = students.institution_id
      AND institutions.user_id = auth.uid()
    )
  );

CREATE POLICY "Usuários podem atualizar alunos de suas instituições"
  ON students FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = students.institution_id
      AND institutions.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = students.institution_id
      AND institutions.user_id = auth.uid()
    )
  );

CREATE POLICY "Usuários podem deletar alunos de suas instituições"
  ON students FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = students.institution_id
      AND institutions.user_id = auth.uid()
    )
  );

CREATE POLICY "Usuários podem visualizar faturas de suas instituições"
  ON invoices FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = invoices.institution_id
      AND institutions.user_id = auth.uid()
    )
  );

CREATE POLICY "Usuários podem criar faturas em suas instituições"
  ON invoices FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = invoices.institution_id
      AND institutions.user_id = auth.uid()
    )
  );

CREATE POLICY "Usuários podem atualizar faturas de suas instituições"
  ON invoices FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = invoices.institution_id
      AND institutions.user_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = invoices.institution_id
      AND institutions.user_id = auth.uid()
    )
  );

CREATE POLICY "Usuários podem deletar faturas de suas instituições"
  ON invoices FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM institutions
      WHERE institutions.id = invoices.institution_id
      AND institutions.user_id = auth.uid()
    )
  );