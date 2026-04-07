import db from "../database/database";
import { Pedidos, PedidoItem } from "../models/item_pedido";  

// Ajustado cliente_id para usuario_id para bater com o INSERT
type PedidoRow = { id: number; usuario_id: number; total: number };

type PedidoItemRow = {
  id: number;
  pedido_id: number;
  produto_id: number;
  quantidade: number;
  preco_unitario: number;
  subtotal: number;
};

export class item_PedidoRepository {
  salvar(pedido: Pedidos): Pedidos {
    const insertPedido = db.prepare("INSERT INTO pedidos (usuario_id, total) VALUES (?, ?)");
    const insertItem = db.prepare(
      "INSERT INTO item_pedido (pedido_id, produto_id, quantidade, preco_unitario, subtotal) VALUES (?, ?, ?, ?, ?)"
    );

    const executar = db.transaction(() => {
      const resultado = insertPedido.run(pedido.usuarioId, pedido.total);
      const pedidoId = Number(resultado.lastInsertRowid);

      const itensSalvos: PedidoItem[] = pedido.itens.map((item) => {
        const res = insertItem.run(pedidoId, item.produtoId, item.quantidade, item.precoUnitario, item.subtotal);
        return {
          id: Number(res.lastInsertRowid),
          pedidoId: pedidoId,
          produtoId: item.produtoId,
          quantidade: item.quantidade,
          precoUnitario: item.precoUnitario,
          subtotal: item.subtotal,
        };
      });

      return { id: pedidoId, usuarioId: pedido.usuarioId, total: pedido.total, itens: itensSalvos };
    });

    return executar();
  }

  listar(): Pedidos[] {
    const pedidos = db.prepare("SELECT * FROM pedidos").all() as PedidoRow[];
    const buscarItens = db.prepare("SELECT * FROM item_pedido WHERE pedido_id = ?");

    return pedidos.map((p) => {
      const itensRows = buscarItens.all(p.id) as PedidoItemRow[];
      const itens: PedidoItem[] = itensRows.map((i) => ({
        id: i.id,
        pedidoId: i.pedido_id,
        produtoId: i.produto_id,
        quantidade: i.quantidade,
        precoUnitario: i.preco_unitario,
        subtotal: i.subtotal,
      }));
      return { id: p.id, usuarioId: p.usuario_id, total: p.total, itens };
    });
  }
}
