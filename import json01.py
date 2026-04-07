import json
import os
from dataclasses import dataclass, asdict
from datetime import datetime


@dataclass
class Agendamento:
    id: int
    usuario_id: int
    produto_id: int
    status: str  # "AGUARDANDO" | "NOTIFICADO" | "LIDO"


@dataclass
class TicketSuporte:
    id: int
    usuario_nome: str
    mensagem: str
    tipo: str  # "TROCA" OU "OUTROS"


@dataclass
class Usuario:
    id: int
    nome: str
    email: str
    telefone: str
    genero: str
    idade: int
    endereco: str
    login: str
    senha: str
    instagram: str


@dataclass
class Produto:
    id: int
    nome: str
    categoria: str
    tamanho: str
    cor: str
    codigo_barras: str
    valor_custo: float
    valor_venda: float
    estoque: int
    fornecedor_id: int


@dataclass
class Fornecedor:
    id: int
    nome_empresa: str
    cnpj: str
    endereco: str
    telefone: str
    email: str


@dataclass
class Funcionario:
    id: int
    nome: str
    email: str
    telefone: str
    genero: str
    idade: int
    endereco: str
    cargo: str
    login: str
    senha: str


@dataclass
class Venda:
    id: int
    usuario_id: int
    produto_id: int
    quantidade: int
    valor_total: float
    data_hora: str


lista_agendamentos = []
tickets_suporte = []
lista_usuarios = []
lista_produtos = []
lista_fornecedores = []
lista_vendas = []
lista_estoque = []
lista_funcionarios = [Funcionario(
    1, "Admin", "admin@email.com", "000", "M", 30, "Rua 1", "Gerente", "admin", "123")]
lista_relatorios = []


def proximo_id(lista):
    if not lista:
        return 1
    return max(item.id for item in lista) + 1


def agora():
    return datetime.now().strftime("%d/%m/%Y %H:%M:%S")


def limpa_tela():
    os.system('cls' if os.name == 'nt' else 'clear')


def salvar_dados():
    dados = {
        "usuarios": [asdict(u) for u in lista_usuarios],
        "produtos": [asdict(p) for p in lista_produtos],
        "fornecedores": [asdict(f) for f in lista_fornecedores],
        "agendamentos": [asdict(a) for a in lista_agendamentos],
        "tickets": [asdict(t) for t in tickets_suporte],
        "funcionarios": [asdict(f) for f in lista_funcionarios]
    }
    with open("database.json", "w", encoding='utf-8') as f:
        json.dump(dados, f, indent=4, ensure_ascii=False)


def carregar_dados():
    global lista_usuarios, lista_produtos, lista_fornecedores, lista_agendamentos, tickets_suporte, lista_funcionarios
    if os.path.exists("database.json"):
        with open("database.json", "r", encoding='utf-8') as f:
            dados = json.load(f)
            lista_usuarios = [Usuario(**u) for u in dados.get("usuarios", [])]
            lista_produtos = [Produto(**p) for p in dados.get("produtos", [])]
            lista_fornecedores = [Fornecedor(**f)
                                  for f in dados.get("fornecedores", [])]
            lista_agendamentos = [Agendamento(**a)
                                  for a in dados.get("agendamentos", [])]
            tickets_suporte = [TicketSuporte(**t)
                               for t in dados.get("tickets", [])]
            # Mantém o admin padrão se o arquivo estiver vazio
            if dados.get("funcionarios"):
                lista_funcionarios = [Funcionario(
                    **f) for f in dados.get("funcionarios", [])]


def verificar_notificacoes(produto_id):

    for agend in lista_agendamentos:
        if agend.produto_id == produto_id and agend.status == "AGUARDANDO":
            agend.status = "NOTIFICADO"


def central_ajuda(user):
    while True:
        limpa_tela()
        print(f"--- Central de Ajuda URBAN STYLE ---")
        print("1. Solicitar Troca de produto")
        print("2. Outras Dúvidas")
        print("0. Voltar")
        op = input("Escolha: ")
        if op == "1":
            msg = input("Informe o produto e o motivo da troca: ")
            tickets_suporte.append(TicketSuporte(
                proximo_id(tickets_suporte), user.nome, msg, "TROCA"))
            print("\nPedido de troca enviado!")
            salvar_dados()
            input("Pressione Enter...")
        elif op == "2":
            msg = input("Como podemos ajudar?: ")
            tickets_suporte.append(TicketSuporte(proximo_id(
                tickets_suporte), user.nome, msg, "OUTROS"))
            print("\nMensagem enviada ao suporte!")
            salvar_dados()
            input("Pressione Enter...")
        elif op == "0":
            break


def agendar_compra_indisponivel(user):
    limpa_tela()
    print("\n--- PRODUTOS ESGOTADOS (AGENDAR REPOSIÇÃO) ---")
    indisponivel = [p for p in lista_produtos if p.estoque == 0]
    if not indisponivel:
        print("Não há produtos indisponíveis no momento.")
        input("Enter...")
        return

    for p in indisponivel:
        print(f"ID: {p.id} | Produto: {p.nome} | Cor: {p.cor}")

    try:
        pid = int(input("\nDigite o ID do produto que deseja agendar: "))
        prod_alvo = next((p for p in indisponivel if p.id == pid), None)
        if prod_alvo:
            lista_agendamentos.append(Agendamento(proximo_id(
                lista_agendamentos), user.id, pid, "AGUARDANDO"))
            print(
                f"Sucesso! Você será notificado quando {prod_alvo.nome} voltar.")
            salvar_dados()
        else:
            print("ID inválido.")
    except ValueError:
        print("Entrada inválida.")
    input("Pressione Enter...")


def vitrine_do_site(user):
    while True:
        limpa_tela()
        # Notificações
        meus_avisos = [a for a in lista_agendamentos if a.usuario_id ==
                       user.id and a.status == "NOTIFICADO"]
        if meus_avisos:
            print("🔔 NOTIFICAÇÃO: Um produto que você agendou voltou ao estoque!")
            for aviso in meus_avisos:
                aviso.status = "LIDO"
            salvar_dados()

        print(f"--- Bem-vindo à Urban Style, {user.nome.upper()} ---")
        print(f"Instagram: {user.instagram}\n")

        if not lista_produtos:
            print("Nenhum produto cadastrado.")
        else:
            for p in lista_produtos:
                status = f"R${p.valor_venda:.2f}" if p.estoque > 0 else "INDISPONÍVEL"
                print(
                    f"[{p.id}] {p.nome} | Cor: {p.cor} | Preço: {status} | Estoque: {p.estoque}")

        print(
            "\n[1] Comprar Produto | [2] Agendar Indisponível | [3] Suporte | [0] Sair")
        op = input("Escolha: ")
        if op == "1":
            comprar(user)
        elif op == "2":
            agendar_compra_indisponivel(user)
        elif op == "3":
            central_ajuda(user)
        elif op == "0":
            break


def registrar_usuarios():
    limpa_tela()
    print("\n--- REGISTRAR USUÁRIO ---")
    nome = input("Nome: ")
    email = input("Email: ")
    instagram = input("@Instagram: ")
    login = input("Login: ")
    senha = input("Senha: ")
    novo_u = Usuario(proximo_id(lista_usuarios), nome, email,
                     "N/D", "N/D", 0, "N/D", login, senha, instagram)
    lista_usuarios.append(novo_u)
    salvar_dados()
    print(f"\nUsuário {nome} registrado com sucesso!")
    input("Pressione Enter...")


def tela_login_usuario():
    while True:
        limpa_tela()
        print("--- URBAN STYLE (SITE) ---")
        print("1. Login Email "
              "2. Login Instagram "
              "3. Criar Conta "
              "4. Voltar")
        op = input("Escolha: ")
        user = None
        if op == "1":
            e = input("Email: ")
            s = input("Senha: ")
            user = next((u for u in lista_usuarios if u.email ==
                        e and u.senha == s), None)
        elif op == "2":
            i = input("@Instagram: ")
            s = input("Senha: ")
            user = next((u for u in lista_usuarios if u.instagram ==
                        i and u.senha == s), None)
        elif op == "3":
            registrar_usuarios()
            continue
        elif op == "4":
            break

        if user:
            vitrine_do_site(user)
        elif op in ["1", "2"]:
            print("\n[X] Erro: Dados incorretos!")
            input("Enter...")


def registrar_funcionario():
    limpa_tela()
    print("--- REGISTRAR FUNCIONÁRIO ---")
    try:
        nome = input("Nome: ")
        email = input("Email: ")
        tel = input("Telefone: ")
        gen = input("Gênero: ")
        idade = int(input("Idade: "))
        end = input("Endereço: ")
        cargo = input("Cargo: ")
        log = input("Login: ")
        sen = input("Senha: ")
        f = Funcionario(proximo_id(lista_funcionarios), nome,
                        email, tel, gen, idade, end, cargo, log, sen)
        lista_funcionarios.append(f)
        salvar_dados()
        print("Sucesso!")
    except ValueError:
        print("Erro: Idade deve ser número.")
    input("Enter...")


def registrar_fornecedor():
    limpa_tela()
    print("--- REGISTRAR FORNECEDOR ---")
    n = input("Nome: ")
    c = input("CNPJ: ")
    e = input("Endereço: ")
    t = input("Tel: ")
    em = input("Email: ")
    lista_fornecedores.append(Fornecedor(
        proximo_id(lista_fornecedores), n, c, e, t, em))
    salvar_dados()
    print("Fornecedor registrado!")
    input("Enter...")


def registrar_produto():
    limpa_tela()
    if not lista_fornecedores:
        print("Registre um fornecedor primeiro.")
        input("Enter...")
        return
    try:
        nome = input("Nome: ")
        preco = float(input("Preço: "))
        est = int(input("Estoque: "))
        for f in lista_fornecedores:
            print(f"ID: {f.id} | {f.nome_empresa}")
        f_id = int(input("ID do fornecedor: "))
        p = Produto(proximo_id(lista_produtos), nome, "Geral", "M",
                    "Padrão", "000", preco*0.5, preco, est, f_id)
        lista_produtos.append(p)
        salvar_dados()
        print("Produto registrado!")
    except ValueError:
        print("Dados inválidos.")
    input("Enter...")


def comprar(user):
    try:
        pid = int(input("ID do produto: "))
        quantidade = int(input("Quantidade: "))
        prod = next((p for p in lista_produtos if p.id == pid), None)
        if prod and quantidade <= prod.estoque:
            prod.estoque -= quantidade
            lista_vendas.append(Venda(proximo_id(
                lista_vendas), user.id, pid, quantidade, prod.valor_venda * quantidade, agora()))
            print(f"Sucesso! Total: R${(prod.valor_venda * quantidade):.2f}")
            salvar_dados()
        else:
            print("Estoque insuficiente ou ID inválido.")
    except ValueError:
        print("Valor inválido.")
    input("Enter...")


def entrada_estoque():
    limpa_tela()
    print("--- ENTRADA DE ESTOQUE ---")
    try:
        pid = int(input("ID do produto: "))
        q = int(input("Qtd: "))
        prod = next((p for p in lista_produtos if p.id == pid), None)
        if prod:
            prod.estoque += q
            verificar_notificacoes(pid)
            print("Estoque atualizado!")
            salvar_dados()
        else:
            print("Produto não encontrado.")
    except ValueError:
        print("Inválido.")
    input("Enter...")


def comprar_produtos():
    # Mesma lógica da entrada, mas simulando compra do fornecedor
    entrada_estoque()


def saida_estoque():
    limpa_tela()
    print("--- SAÍDA DE ESTOQUE ---")
    try:
        pid = int(input("ID: "))
        q = int(input("Qtd: "))
        prod = next((p for p in lista_produtos if p.id == pid), None)
        if prod and q <= prod.estoque:
            prod.estoque -= q
            salvar_dados()
            print("Saída registrada.")
        else:
            print("Erro no estoque.")
    except ValueError:
        print("Inválido.")
    input("Enter...")


def saida_venda(): saida_estoque()
def saida_troca(): saida_estoque()
def saida_avaria(): saida_estoque()


def listar_produtos():
    limpa_tela()
    print("--- LISTA DE PRODUTOS ---")
    if not lista_produtos:
        print("Vazio.")
    else:
        for p in lista_produtos:
            print(
                f"ID: {p.id} | {p.nome} | Estoque: {p.estoque} | R${p.valor_venda:.2f}")
    input("Enter...")


def listar_tickets():
    limpa_tela()
    print("--- TICKETS ---")
    for t in tickets_suporte:
        print(f"ID: {t.id} | {t.usuario_nome} | {t.tipo}: {t.mensagem}")
    input("Enter...")


def listar_compras():
    limpa_tela()
    print("--- HISTÓRICO DE VENDAS ---")
    for v in lista_vendas:
        print(
            f"ID: {v.id} | Prod ID: {v.produto_id} | Total: R${v.valor_total:.2f}")
    input("Enter...")


def listar_movimentacoes():
    print("Logs de movimentação simplificados.")
    input("Enter...")


def relatorios():
    limpa_tela()
    print("--- RELATÓRIOS ---")
    print(
        f"Produtos: {len(lista_produtos)} | Total Estoque: {sum(p.estoque for p in lista_produtos)}")
    input("Enter...")


def tela_login_adm():
    limpa_tela()
    print("--- ACESSO RESTRITO (ADMIN) ---")
    l = input("Login: ")
    s = input("Senha: ")
    adm = next((f for f in lista_funcionarios if f.login ==
               l and f.senha == s), None)
    if adm:
        menu_administrativo(adm)
    else:
        print("Acesso negado!")
        input("Enter...")


def menu_administrativo(adm):
    while True:
        limpa_tela()
        print(f"--- MENU ADM | {adm.cargo}: {adm.nome} ---")
        print("1-Funcionario "
              "2-Fornecedor  "
              "3-Produto "
              "4-Entrada "
              "5-Compra Forn. "
              "6-Saida "
              "7-Venda "
              "8-Troca "
              "9-Avaria "
              "10-Listar "
              "11-Vendas "
              "12-Movim. "
              "13-Relat. "
              "14-Tickets "
              "0-Sair")
        op = input("Escolha: ")
        if op == "1":
            registrar_funcionario()
        elif op == "2":
            registrar_fornecedor()
        elif op == "3":
            registrar_produto()
        elif op == "4":
            entrada_estoque()
        elif op == "5":
            comprar_produtos()
        elif op == "6":
            saida_estoque()
        elif op == "7":
            saida_venda()
        elif op == "8":
            saida_troca()
        elif op == "9":
            saida_avaria()
        elif op == "10":
            listar_produtos()
        elif op == "11":
            listar_compras()
        elif op == "12":
            listar_movimentacoes()
        elif op == "13":
            relatorios()
        elif op == "14":
            listar_tickets()
        elif op == "0":
            break


def menu_principal():
    carregar_dados()
    while True:
        limpa_tela()
        print("=== URBAN STYLE ===")
        print("1 - Área do Cliente (Site)\n2 - Área Administrativa\n0 - Sair")
        op = input("Escolha: ")
        if op == "1":
            tela_login_usuario()
        elif op == "2":
            tela_login_adm()
        elif op == "0":
            break


if __name__ == "_main_":
    menu_principal()
