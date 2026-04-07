import db from "../database/database";

type Fornecedor = {
    id?: number;
    nome: string;
    cnpj: string;
    endereco: string;
    telefone: string;
    email: string;
};


type FornecedorRow = {
    id?: number;
    nome: string;
    cnpj: string;
    endereco: string;
    telefone: string;
    email: string;
};

export class FornecedorRepository {
    salvar(fornecedor: Fornecedor):
Fornecedor {
        // REPARO: Adicionado os 5 "?" para as 5 colunas e corrigido a ordem dos parâmetros no run
        const insert = db.prepare("INSERT INTO fornecedor (nome, cnpj, endereco, telefone, email) VALUES (?, ?, ?, ?, ?)");

    const resultado = insert.run(
        fornecedor.nome,
        fornecedor.cnpj,
        fornecedor.endereco, // Invertido para bater com a ordem do INSERT acima
        fornecedor.telefone,
        fornecedor.email);

        return {
            id:
            Number(resultado.lastInsertRowid),
            nome: fornecedor.nome,
            cnpj: fornecedor.cnpj,
            telefone: fornecedor.telefone,
            endereco: fornecedor.endereco,
            email: fornecedor.email,
        };
    } 

    lista():
     Fornecedor [] {
        const rows = db.prepare("SELECT * FROM fornecedor").all() as FornecedorRow[];

        // REPARO: Removido a quebra de linha após o 'return' (que causava erro de retorno vazio) 
        // e corrigido f.cnpj para f.nome no mapeamento
        return rows.map((f) => ({
            id: f.id, 
            nome: f.nome, 
            cnpj: f.cnpj, 
            telefone: f.telefone, 
            endereco: f.endereco, 
            email: f.email,
        }));
}

    buscarPorId(id: number):
    Fornecedor | null {
        // REPARO: Corrigido o erro de digitação "SELET" para "SELECT"
        const row = db.prepare("SELECT * FROM fornecedor WHERE id = ?")
        .get(id) as FornecedorRow | undefined;
        if(!row) return null;

        return {
            id: row.id,
            nome: row.nome,
            cnpj: row.cnpj,
            telefone: row.telefone,
            endereco: row.endereco,
            email: row.email,
        }
    }

    // REPARO: Adicionado a tipagem : Fornecedor no parâmetro para o TS não reclamar
    atualizar(id: number, fornecedor: Fornecedor): Fornecedor {
        const update = db.prepare("UPDATE fornecedor SET nome = ?, cnpj = ?, telefone = ?, endereco = ?, email = ? WHERE id = ?");

        update.run(
            fornecedor.nome,
            fornecedor.cnpj,
            fornecedor.telefone,
            fornecedor.endereco,
            fornecedor.email,
            id
        );

        return {
            id,
            nome: fornecedor.nome,
            cnpj: fornecedor.cnpj,
            telefone: fornecedor.telefone,
            endereco: fornecedor.endereco,
            email: fornecedor.email,
        };
    }

    deletar(id: number):
    void {
        const del = db.prepare("DELETE FROM fornecedor WHERE id = ?");
        del.run(id);
    }
} 


