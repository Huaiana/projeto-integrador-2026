import { app } from "../server";
import { Request, Response } from "express";
import { UsuarioRepository } from "../repository/UsuarioRepository";

export function UsuarioController() {
  const repository = new UsuarioRepository();

  app.get("/usuarios", (req: Request, res: Response) => {
    const { nome } = req.query;

    if (nome) {
      const usuario = repository.buscarPorNome(nome as string);
      if (!usuario) return res.status(404).json({ erro: "Usuário não encontrado" });
      return res.json(usuario);
    }

    res.json(repository.listar());
  });

  app.get("/usuarios/:id", (req: Request, res: Response) => {
    const rawId = req.params.id;
    const id = Number.parseInt(Array.isArray(rawId) ? rawId[0] : rawId);
    const usuario = repository.buscarPorId(id);
    if (!usuario) return res.status(404).json({ erro: "Usuário não encontrado" });
    res.json(usuario    );
  });

  app.post("/usuarios", (req: Request, res: Response) => {
    try {
      const { nome, email, senha, instagram, telefone, genero, idade, endereco } = req.body;

      if (!nome || nome.trim().length === 0) throw new Error("Nome é obrigatório");
      if (!email || !email.includes("@")) throw new Error("Email inválido");
      if (!senha || senha.trim().length === 0) throw new Error("Senha é obrigatória");

      const usuario = repository.salvar({ nome, email, senha, instagram, telefone, genero, idade, endereco });
      res.status(201).json(usuario);
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : "Erro interno";
      res.status(400).json({ erro: mensagem });
    }
  });
}
