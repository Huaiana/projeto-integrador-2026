import { app } from "../server";
import { Request, Response } from "express";
import { item_PedidoRepository } from "../repository/Item_Pedido";
import { ProdutoRepository } from "../repository/ProdutoRepositorio";
import { Pedidos, PedidoItem } from "../models/item_pedido";

export function Item_pedidoController() {
  const pedidoRepository = new item_PedidoRepository();
  const produtoRepository = new ProdutoRepository();

  app.get("/produtos", (req, res) => {
    res.json(produtoRepository.listar());
  });

  app.post("/produtos", (req, res) => {
    try {
      const { usuarioId, itens } = req.body as { usuarioId: number; itens: Array<{ produtoId: number; quantidade: number; precoUnitario: number; subtotal?: number }> };

      if (!usuarioId || !Array.isArray(itens) || itens.length === 0) {
        return res.status(400).json({ erro: "Dados de pedido inválidos" });
      }

      const itensValidos: PedidoItem[] = itens.map((item) => {
        const produto = produtoRepository.buscarPorId(item.produtoId);
        if (!produto) {
          throw new Error(`Produto ${item.produtoId} não encontrado`);
        }

        if (item.quantidade <= 0) {
          throw new Error("Quantidade deve ser maior que zero");
        }

        if ((produto as any).estoque !== undefined && item.quantidade > (produto as any).estoque) {
          throw new Error(`Estoque insuficiente para o produto ${item.produtoId}`);
        }

        const subtotal = item.subtotal ?? item.quantidade * (item.precoUnitario ?? (produto as any).preco ?? (produto as any).valor_venda ?? 0);

        return {
          produtoId: item.produtoId,
          quantidade: item.quantidade,
          precoUnitario: item.precoUnitario ?? (produto as any).preco ?? (produto as any).valor_venda ?? 0,
          subtotal,
        } as PedidoItem;
      });

      const total = itensValidos.reduce((acc, item) => acc + item.subtotal, 0);
      const novoPedido: Pedidos = { usuarioId, total, itens: itensValidos };
      const pedidoCriado = pedidoRepository.salvar(novoPedido);

      res.status(201).json(pedidoCriado);
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : "Erro interno";
      res.status(400).json({ erro: mensagem });
    }
  });
}

