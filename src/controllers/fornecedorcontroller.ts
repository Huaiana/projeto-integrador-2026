import { Request, Response } from 'express';
import Fornecedor from '../models/fornecedor';
import { FornecedorRepository } from '../repository/FornecedorRepository';

export function FornecedorController() {
  const repositorio = new FornecedorRepository();

  app.get("/fornecedores", (req, res) => {
    const fornecedores = repositorio.lista();
    res.json(fornecedores);
  });

  app.get("/fornecedores/:id", (req, res) => {
    const id = Number(req.params.id);
    const fornecedor = repositorio.buscarPorId(id);
    if (!fornecedor) {
      return res.status(404).json({ message: "Fornecedor não encontrado" });
    }
    res.json(fornecedor);
  });

  app.post("/fornecedores", (req, res) => {
    const { nome, cnpj, telefone, email, endereco } = req.body;

    if (!nome || !cnpj || !email) {
      return res.status(400).json({ message: "Dados incompletos" });
    }

    const resultado = repositorio.salvar({
      nome,
      cnpj,
      telefone,
      email,
      endereco,
    });

    res.status(201).json(resultado);
  });
}


