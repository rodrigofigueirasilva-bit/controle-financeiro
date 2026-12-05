# Plano de construção do Controle Financeiro Pessoal

Base: SPEC.md, versão fechada em 30/11/2026. Cada etapa entrega algo que Rodrigo consegue abrir e conferir. O mais incerto vem primeiro, que é saber o que cada banco realmente entrega pelo Open Finance.

## Etapa 1: Contas e autorizações
O que entrega: tudo o que só Rodrigo pode fazer, concluído, para o resto do trabalho seguir sem interrupção.
Pronto quando:
- [ ] Conta criada em meu.pluggy.ai, com Bradesco Prime, BTG, C6 e XP autorizados.
- [ ] Conta criada no painel de desenvolvedor da Pluggy, conector MeuPluggy adicionado dentro do período de teste, com Client ID, Client Secret e os quatro itemIds entregues a Claude por canal seguro.
- [ ] Domínio pessoal registrado na Hostinger.
- [ ] Chave de publicação cadastrada no painel da VPS da Hostinger.
- [ ] Repositório privado criado no GitHub.
Como você vai conferir: Claude envia o roteiro clique a clique de cada item, e você marca cada um como feito no chat.
Depende de: nenhuma.

## Etapa 2: Servidor no ar com login
O que entrega: o endereço financas.(seu domínio) abre no celular com cadeado de segurança, pede Face ID ou digital e pode ser instalado na tela inicial, ainda sem dados.
Pronto quando:
- [ ] Docker, Postgres e certificado HTTPS funcionando na VPS sem afetar o que já roda nela.
- [ ] Cadastro da biometria do seu celular e do seu PC concluído.
- [ ] Acesso sem login bloqueado em qualquer aparelho.
Como você vai conferir: abre o endereço no celular, instala na tela inicial, entra com Face ID, e tenta abrir em aba anônima para ver que é barrado.
Depende de: Etapa 1.

## Etapa 3: Bancos conectados e diagnóstico dos dados
O que entrega: uma tela com o saldo de cada conta, cartão e aplicação dos quatro bancos e um relatório do que cada banco entregou (parcelas futuras do cartão, CNPJ dos fundos, vencimento dos títulos, Pix da FPSV identificáveis).
Pronto quando:
- [ ] Sincronização diária e por aviso da Pluggy funcionando.
- [ ] 12 meses de lançamentos carregados.
- [ ] Relatório de diagnóstico apresentado no chat com as lacunas de cada banco.
Como você vai conferir: compara o saldo de cada conta com o aplicativo do banco no mesmo dia.
Depende de: Etapa 2.

**Ponto de conferência A.** Você confirma os saldos e decidimos, com base no diagnóstico, se alguma regra da especificação precisa de ajuste.

## Etapa 4: Lançamentos
O que entrega: a tela Lançamentos com todos os gastos e entradas, já separando pagamento de fatura, transferências entre suas contas, aplicações, recebimentos da FPSV e recebimentos do empréstimo aos sócios.
Pronto quando:
- [ ] Nenhum pagamento de fatura ou transferência entre contas próprias aparece como gasto.
- [ ] Filtros por mês, conta, cartão e categoria funcionando.
Como você vai conferir: abre novembro de 2026 e confere alguns lançamentos com o extrato do banco.
Depende de: Etapa 3.

## Etapa 5: Classificação automática
O que entrega: os gastos saem classificados nas suas 18 categorias, com fila "a classificar" e reclassificação com um toque.
Pronto quando:
- [ ] Planilha lida (sem alteração) e lançamentos classificados importados como aprendizado.
- [ ] Pelo menos 90% dos lançamentos de 2026 saem na mesma categoria da planilha.
Como você vai conferir: limpa a fila "a classificar" de novembro no celular.
Depende de: Etapa 4.

**Ponto de conferência B.** Você usa o app por alguns dias para classificar e corrigir, e aprova antes de seguir.

## Etapa 6: Despesas fixas
O que entrega: a tabela de despesas fixas importada da planilha, com reconhecimento automático dos pagamentos e marcação de pendentes.
Pronto quando:
- [ ] As 9 despesas fixas cadastradas com valor de referência, tolerância e dia previsto.
- [ ] Os pagamentos de novembro reconhecidos corretamente.
Como você vai conferir: vê novembro com cada despesa fixa marcada como paga ou pendente.
Depende de: Etapa 4.

## Etapa 7: Limite do mês
O que entrega: a tela Início com quanto ainda dá para gastar no mês, com receita virtual, parcelas futuras, reserva a partir de junho de 2027 e saldo reservado para amortização.
Pronto quando:
- [ ] Receita virtual com memória de cálculo dos 6 meses usados.
- [ ] Parcelas futuras de cada cartão batendo com o total informado pelo banco.
- [ ] Saldo reservado para amortização com destaque ao atingir R$ 20.000.
Como você vai conferir: compara o limite de dezembro com uma conta manual feita por você.
Depende de: Etapas 5 e 6.

**Ponto de conferência C.** Este é o coração do app. Você valida a conta do limite antes de seguir.

## Etapa 8: Aplicações e rendimento
O que entrega: a tela Aplicações com patrimônio, rendimento do mês em reais e percentual, comparação com o CDI, aportes e resgates.
Pronto quando:
- [ ] Saldos de 30/11/2026 carregados a partir dos extratos de posição de novembro.
- [ ] Fotografia diária dos saldos gravando desde a Etapa 3.
- [ ] Rendimento de dezembro dentro de R$ 50 do extrato de cada instituição.
- [ ] Tela Patrimônio com imóvel menos saldo devedor e consórcio, juros e amortização separados no resumo do mês.
- [ ] Valor inicial do consórcio carregado do extrato da carta e parcelas do cartão reconhecidas.
- [ ] Tabela de evolução do financiamento e simulador de amortização extraordinária (juros e amortização das próximas parcelas, prazo e juros economizados).
Como você vai conferir: no início de janeiro, compara dezembro com os extratos, e o saldo devedor com a aba Imóvel da planilha.
Depende de: Etapa 3.

## Etapa 9: Liquidez
O que entrega: a tela Liquidez com o patrimônio por faixa de prazo de resgate.
Pronto quando:
- [ ] Prazos de fundos obtidos da CVM pelo CNPJ e vencimentos de títulos pela Pluggy.
- [ ] Lista de ativos sem prazo zerada por você.
- [ ] Soma das faixas, com a faixa ilíquido, igual ao patrimônio bruto.
Como você vai conferir: confere dois ou três fundos conhecidos (por exemplo um D+30) na faixa certa.
Depende de: Etapa 8.

**Ponto de conferência D.** Você revisa Aplicações e Liquidez juntas.

## Etapa 10: Cópia de segurança e fechamento
O que entrega: cópia semanal criptografada no seu Google Drive, aviso de autorização perto de vencer e verificação final de todos os critérios da especificação.
Pronto quando:
- [ ] Primeira cópia de segurança gravada no Drive e restaurada com sucesso num teste.
- [ ] Todos os 10 critérios de "Como saber que está pronto" conferidos.
Como você vai conferir: vê o arquivo na pasta do Drive e recebe o relatório final da verificação no chat.
Depende de: Etapas 7 e 9.
