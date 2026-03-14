export interface Database {
  public: {
    Tables: {
      institutions: {
        Row: {
          id: string;
          name: string;
          cnpj: string | null;
          email: string;
          phone: string | null;
          address: string | null;
          user_id: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          cnpj?: string | null;
          email: string;
          phone?: string | null;
          address?: string | null;
          user_id: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          cnpj?: string | null;
          email?: string;
          phone?: string | null;
          address?: string | null;
          user_id?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      students: {
        Row: {
          id: string;
          institution_id: string;
          name: string;
          email: string | null;
          cpf: string | null;
          phone: string | null;
          enrollment_number: string | null;
          course: string | null;
          status: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          institution_id: string;
          name: string;
          email?: string | null;
          cpf?: string | null;
          phone?: string | null;
          enrollment_number?: string | null;
          course?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          institution_id?: string;
          name?: string;
          email?: string | null;
          cpf?: string | null;
          phone?: string | null;
          enrollment_number?: string | null;
          course?: string | null;
          status?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      invoices: {
        Row: {
          id: string;
          student_id: string;
          institution_id: string;
          amount: number;
          due_date: string;
          payment_date: string | null;
          status: string;
          description: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          institution_id: string;
          amount: number;
          due_date: string;
          payment_date?: string | null;
          status?: string;
          description?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          institution_id?: string;
          amount?: number;
          due_date?: string;
          payment_date?: string | null;
          status?: string;
          description?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export type Institution = Database['public']['Tables']['institutions']['Row'];
export type Student = Database['public']['Tables']['students']['Row'];
export type Invoice = Database['public']['Tables']['invoices']['Row'];
