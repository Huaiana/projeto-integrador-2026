export interface Estoque {
    id?: number;
    produto_id: number;
    quantidade: number;
    tipo_movimentacao: string;
    data_movimentacao?: Date;
}

