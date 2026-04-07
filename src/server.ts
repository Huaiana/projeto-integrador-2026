import express from "express";

import { UsuarioController } from "./controllers/UsuarioController";
import { ProdutoController } from "./controllers/produtoController";
import { Item_pedidoController } from "./controllers/item_pedidoController";
import { EstoqueController } from "./controllers/Estoquecontroller";
import { FornecedorController } from "./controllers/fornecedorcontroller";
import { PagamentoController } from "./controllers/Pagamentocontroller";  







export const app = express();

app.use(express.json());

UsuarioController();
ProdutoController();
Item_pedidoController();
EstoqueController();
FornecedorController(); 
PagamentoController();


app.listen(3000, () => {
  console.log("Servidor rodando em http://localhost:3000");
});
