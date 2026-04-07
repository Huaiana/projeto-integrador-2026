export interface Item_pedido {
    id?: number;
    id_pedido: number;
    id_produto: number;
    quantidade: number;
    valor_unitario: number;
    data_hora: Date;
}

export interface PedidoItem {
    id?: number;
    pedidoId: number;
    produtoId: number;
    quantidade: number;
    precoUnitario: number;
    subtotal: number;
}

export interface Pedidos {
    id?: number;
    usuarioId: number;
    total: number;
    itens: PedidoItem[];
}
