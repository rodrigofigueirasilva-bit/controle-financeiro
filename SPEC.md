# Especificação do Controle Financeiro Pessoal

Versão 1, de 30/11/2026. Projeto de uso exclusivo de Rodrigo Figueira Silva, pessoa física.

## Objetivo

Substituir no dia a dia a "Planilha 2026" por um aplicativo que se alimenta sozinho dos dados bancários via Open Finance e responde, a qualquer momento, quanto ainda pode ser gasto no mês sem comprometer despesas fixas, parcelas já assumidas e a reserva mensal. O app também mostra o rendimento real das aplicações e quanto do patrimônio pode ser resgatado em cada prazo.

Histórias que o app precisa cumprir

1. Rodrigo abre o app no celular e vê quanto ainda pode gastar no mês, já descontadas as despesas fixas, as parcelas que caem no mês e a reserva.
2. Rodrigo faz um Pix pequeno sem anotar nada, e no dia seguinte o Pix aparece no app, classificado ou na fila "a classificar".
3. O condomínio é pago com valor um pouco diferente do previsto, e o app reconhece o pagamento e marca a despesa fixa como paga.
4. Rodrigo faz uma compra parcelada em 6 vezes, e o app passa a descontar uma parcela em cada um dos 6 meses seguintes.
5. No início de cada mês, Rodrigo vê quanto as aplicações renderam no mês anterior, sem que aportes e resgates distorçam o número.
6. Antes de decidir um resgate, Rodrigo vê quanto do patrimônio está disponível em D+0, até D+5, até D+30 e assim por diante.
7. Rodrigo vê o patrimônio total, somando aplicações, o imóvel pelo valor de mercado menos o saldo devedor do financiamento e o que já pagou no consórcio, e sabe que a parcela do consórcio e a amortização do financiamento aumentam patrimônio em vez de contar como despesa.

## Fonte dos dados

1. Os dados vêm do Meu Pluggy (gratuito, uso pessoal, até 5 conexões), com quatro instituições conectadas, Bradesco Prime, BTG, C6 e XP.
2. Na primeira conexão vêm até 12 meses de transações de conta e cartão e até 1 ano de movimentações de aplicações.
3. O Meu Pluggy atualiza cada conexão uma vez a cada 24 horas e não permite atualização manual. O app mostra sempre a data e hora da última atualização de cada banco.
4. A autorização no painel da Pluggy vale um ano, e cada banco tem seu próprio consentimento. O app avisa com 30 dias de antecedência quando alguma autorização estiver para vencer.
5. A "Planilha 2026" é lida uma única vez, sem nenhuma alteração, para importar a tabela de despesas fixas e os lançamentos de cartão já classificados, que ensinam ao app as categorias.

## Regras de cálculo

### Limite de gastos do mês

Limite disponível = receita virtual menos despesas fixas do mês menos reserva do mês menos parcelas de compras anteriores que caem no mês menos gastos variáveis já feitos no mês.

1. A receita virtual é a média dos 6 meses de menor recebimento da FPSV dentro dos últimos 12 meses fechados. Os recebimentos da FPSV caem na conta do BTG e são identificados pelo CNPJ ou nome do pagador nos Pix e transferências recebidos nessa conta. A tela de configurações mostra os 12 meses, os 6 escolhidos e a conta.
2. Os pagamentos mensais do empréstimo aos sócios da FPSV (Martina, Gabriel e Thiago) caem no C6, são identificados à parte e não entram na receita virtual nem no limite de gastos. Esses valores ficam reservados para amortização extraordinária do financiamento do Cap Ferrat. O app acumula o saldo reservado e, quando aparece um pagamento de amortização extraordinária ao Bradesco, abate desse saldo, sem contar o pagamento como gasto. O pagamento em si continua sendo feito por Rodrigo, porque o app não movimenta dinheiro. A meta de amortização é de R$ 20.000 por vez (valor editável). Quando o saldo reservado atinge a meta, a tela inicial passa a exibir em destaque que há valor disponível para amortizar. A notificação no celular para esse aviso fica para a segunda versão, junto com os demais alertas.
3. As despesas fixas entram pelo valor de referência enquanto não pagas e pelo valor efetivamente pago depois de reconhecidas.
4. A reserva é zero até maio de 2027 e R$ 25.000 por mês a partir de junho de 2027, valor editável na tela de configurações.
5. Compras parceladas no cartão consomem uma parcela por mês, a partir do mês da compra (decisão confirmada em 30/11/2026). Compras à vista consomem o valor inteiro no mês da compra.
6. Gastos variáveis são todas as compras no cartão e saídas por Pix, boleto ou débito que não sejam despesa fixa, transferência entre contas próprias, aplicação financeira ou pagamento de fatura.
7. Pagamento de fatura de cartão e transferências entre contas próprias nunca contam como gasto, para não haver contagem dupla.

### Despesas fixas

1. A tabela parte dos valores da planilha (financiamento 32.000, escola 11.260, condomínio 10.000, Bia com tributos 4.285,50, empregada 2.300, plano de saúde HB 1.970, plano de saúde Rodrigo 1.200, Gilberto 1.071, celular 130).
2. Cada despesa tem nome, valor de referência, tolerância de variação em percentual, dia previsto de pagamento e regra de reconhecimento (favorecido, palavra na descrição ou conta de destino).
3. Um pagamento dentro da tolerância é reconhecido sozinho. Fora da tolerância, o app pergunta se é a despesa fixa.
4. Despesa não reconhecida até 5 dias depois do dia previsto aparece em destaque como pendente.

### Classificação de gastos

1. As categorias são as 18 da planilha (A classificar, Assinaturas pessoais, Compras online, Educação e certificações, Estornos e créditos, Estética/Saúde, Ferramentas profissionais e IA, Lazer e apostas, Mercado, açougue e empórios, Pets, Reforma e Casa, Restaurantes, cafés e delivery, Saúde, Seguros, Serviços domésticos, Transporte, Vestuário, Viagens).
2. A classificação usa, nesta ordem, regras definidas por Rodrigo, o histórico de classificações anteriores do mesmo estabelecimento e a categoria sugerida pela Pluggy.
3. O que não for classificado com segurança vai para a fila "a classificar". Ao corrigir um lançamento, o app pergunta se deve aplicar a mesma categoria aos próximos do mesmo estabelecimento.

### Rendimento das aplicações

1. O cálculo começa com o saldo de cada aplicação em 30/11/2026, tirado dos extratos mensais de posição de novembro de cada instituição, que Rodrigo baixa e entrega no início de dezembro, já que a Pluggy informa o saldo atual e não o saldo de datas passadas.
2. O app guarda uma fotografia diária do saldo de cada aplicação.
3. Rendimento do mês em reais = saldo final menos saldo inicial menos aportes mais resgates.
4. Rendimento percentual pelo método de Dietz modificado, que pondera cada aporte e resgate pelos dias em que o dinheiro ficou aplicado.
5. Os números aparecem por ativo, por instituição e no total, com aportes e resgates do mês listados à parte.
6. O rendimento percentual de cada mês é comparado com o CDI acumulado do mesmo mês, obtido da série pública do Banco Central, e exibido também como percentual do CDI (por exemplo, 104% do CDI).

### Patrimônio, imóvel e consórcio

1. O patrimônio total soma saldos em conta, aplicações, o imóvel do Cap Ferrat pelo valor de mercado informado por Rodrigo (hoje R$ 7.000.000, conforme a aba Imóvel da planilha) e o valor acumulado do consórcio pessoa física, e subtrai o saldo devedor do financiamento Bradesco.
2. O saldo devedor é calculado pela tabela Price do contrato (R$ 2.850.000, 420 meses, primeira parcela em 28/04/2026, parcela de R$ 32.000, mesma taxa da aba Imóvel) e abatido a cada amortização extraordinária identificada. Se o Bradesco enviar o saldo do contrato pelo Open Finance, esse valor serve de conferência e prevalece quando divergir.
3. A parcela do financiamento continua inteira no limite do mês. No resumo do mês, os juros contam como despesa e a amortização conta como aumento de patrimônio. A amortização extraordinária conta inteira como patrimônio.
4. A parcela do consórcio é paga no cartão de crédito e é reconhecida pela descrição do lançamento. Ela não conta como despesa em nenhuma categoria nem na taxa de poupança, entra como aporte no patrimônio e continua descontada do limite do mês, porque o dinheiro sai.
5. O valor inicial do consórcio vem do extrato da carta enviado por Rodrigo, com o total pago até a data do extrato. Depois disso o app soma cada parcela reconhecida. Quando a carta for contemplada e usada para quitar o financiamento, o app registra a troca entre consórcio e saldo devedor, sem gasto.
6. O valor do imóvel é editável a qualquer momento e o app guarda o histórico das alterações.
7. O app mantém a tabela de evolução do financiamento, parcela a parcela, com juros, amortização, seguros e taxas, saldo devedor e as amortizações extraordinárias já feitas. A base é o contrato (Price, 11,6566% a.a. + TR, 420 meses) conferida com o demonstrativo de evolução do Bradesco, porque a parcela de R$ 32.000 inclui seguros e taxa de administração além de juros e amortização.
8. Um simulador de amortização extraordinária recebe um valor e mostra, para as próximas parcelas, quanto passa a ser juros e quanto passa a ser amortização, o novo saldo devedor, quantos meses o prazo encurta e quanto de juros deixa de ser pago no total. O padrão é manter a parcela e reduzir o prazo, com opção de manter o prazo e reduzir a parcela. Até três valores são comparados lado a lado no mesmo mês (por exemplo R$ 100.000, R$ 200.000 e R$ 300.000), e o simulador mostra quanto o saldo reservado e o saldo disponível em D+0 cobrem de cada cenário.

### Liquidez

1. Faixas de resgate D+0, D+1 a D+5, D+6 a D+30, D+31 a D+90, acima de D+90 e títulos que só liquidam no vencimento (agrupados por ano de vencimento).
2. Para renda fixa, o app usa a data de vencimento informada pela Pluggy.
3. Para fundos, o app usa o CNPJ do fundo informado pela Pluggy para buscar os prazos de conversão e pagamento do resgate na base pública da CVM, e soma os dois.
4. Ativos sem prazo identificado aparecem numa lista para Rodrigo informar o prazo uma única vez.
5. Imóvel e consórcio ficam numa faixa própria, "ilíquido", separada de "acima de D+90", e ficam fora da comparação de rendimento com o CDI.

## Telas

1. Início, com o limite disponível do mês em destaque, a barra de consumo, as despesas fixas pagas e pendentes, o número de lançamentos a classificar, o saldo reservado para amortização do financiamento e a data da última atualização de cada banco.
2. Lançamentos, com a lista do mês filtrável por categoria, conta e cartão, a fila "a classificar" e a reclassificação com um toque.
3. Despesas fixas, com a tabela editável e a situação de cada despesa no mês.
4. Aplicações, com patrimônio total, rendimento do mês em reais e percentual, detalhamento por ativo e aportes e resgates.
5. Liquidez, com o patrimônio em cada faixa de prazo, em reais e percentual.
6. Patrimônio, com o total, o financeiro, o imóvel menos o saldo devedor, o consórcio e a evolução mês a mês.
7. Configurações, com memória de cálculo da receita virtual, reserva, categorias e regras, prazos de resgate pendentes e situação e validade das conexões.

## Dados

1. O app guarda contas, cartões, transações, parcelas, aplicações, movimentações de aplicações, fotografias diárias de saldo, despesas fixas, categorias, regras de classificação e prazos de resgate.
2. Todos esses dados são financeiros e sensíveis. Só Rodrigo vê, lança, corrige e apaga.
3. O app é somente leitura em relação aos bancos e não faz Pix, pagamento ou resgate.
4. Nenhuma senha de banco passa pelo app. A autorização de cada banco é feita por Rodrigo dentro do Meu Pluggy.
5. As chaves da Pluggy e do banco de dados ficam em variáveis protegidas do servidor e nunca no código.
6. Uma cópia de segurança completa do banco de dados é gerada toda semana, criptografada com senha, e enviada para uma pasta própria no Google Drive pessoal de Rodrigo. São mantidas as 12 cópias mais recentes. Por ser um arquivo de dados, e não um documento, a cópia não é salva em formato Word.

## Tecnologia

1. Aplicativo web instalável (PWA) em Next.js e TypeScript, um único código para celular e PC.
2. Hospedagem no servidor VPS que Rodrigo já possui na Hostinger, com Ubuntu 24.04, sem custo adicional.
3. App e banco de dados rodam em contêineres Docker isolados (compartimentos fechados no servidor), para não interferir em outros sistemas que já estejam no servidor.
4. Banco de dados Postgres no mesmo servidor, sem porta aberta para a internet e acessível apenas pelo próprio app.
5. Acesso ao app somente por endereço seguro (HTTPS) em subdomínio de domínio pessoal a ser registrado na Hostinger (por exemplo financas.rodrigofigueira.com.br, conforme disponibilidade), com certificado gratuito renovado automaticamente. O domínio é obrigatório, porque o login por biometria e a instalação como aplicativo não funcionam com endereço numérico de servidor.
6. Sincronização por rotina diária agendada no servidor, acionada também pelos avisos automáticos (webhooks) que a Pluggy envia quando um banco é atualizado.
7. Login com biometria do aparelho (passkey, Face ID ou digital) e, como alternativa, senha com código de segundo fator.
8. Código em repositório privado no GitHub (rodrigofigueirasilva-bit). Cada versão aprovada é publicada no servidor a partir do repositório.
9. Custo mensal adicional previsto zero. Se Rodrigo não tiver domínio pessoal, o registro de um .com.br custa em torno de R$ 40 por ano.

Comandos (executados por Claude, nunca por Rodrigo)

1. `npm run dev` roda o app no ambiente de desenvolvimento.
2. `npm test` roda os testes, incluindo os testes das regras de cálculo com dados fictícios.
3. A publicação no servidor é feita automaticamente pelo GitHub a cada versão aprovada, por conexão segura (SSH) com chave exclusiva para essa finalidade, cadastrada uma vez no painel da Hostinger.

## Limites

Sempre

1. Testar as regras de cálculo antes de publicar.
2. Validar o que for digitado nas telas.
3. Manter senhas e chaves fora do código.

Perguntar antes

1. Mudar a estrutura dos dados.
2. Adicionar qualquer serviço pago ou biblioteca nova relevante.
3. Mudar permissões ou forma de login.

Nunca

1. Apagar dados reais.
2. Publicar com teste falhando.
3. Alterar a planilha original no Drive.
4. Executar qualquer operação financeira nos bancos.

## Fora do escopo desta versão

Lugano, Reforma e o controle do saldo do Empréstimo sócios FPSV (o app apenas identifica os recebimentos no C6). Pagamentos pelo app. Acesso de outras pessoas. Alertas por WhatsApp, e-mail ou notificação. Imposto de renda. Atualização mais de uma vez por dia (limite do Meu Pluggy).

## Como saber que está pronto

1. As quatro instituições aparecem conectadas e o saldo de cada conta no app é igual ao do aplicativo do banco no mesmo dia.
2. Os lançamentos de 12 meses estão carregados e, comparados com a classificação da planilha nos meses de 2026, pelo menos 90% saem na categoria certa sem intervenção.
3. A receita virtual exibida bate com o cálculo manual dos 6 piores meses.
4. A soma das parcelas futuras de cada cartão bate com o total de parcelas a vencer mostrado pelo banco.
5. Em dezembro de 2026, cada despesa fixa paga aparece marcada no app em até 24 horas.
6. O rendimento de dezembro de 2026 em reais bate com os extratos das corretoras, com diferença máxima de R$ 50 por instituição.
7. A soma das faixas de liquidez, incluída a faixa ilíquido, é igual ao patrimônio bruto e nenhum ativo fica sem prazo.
8. O app instalado no celular abre a tela inicial em menos de 2 segundos.
9. Sem login biométrico ou segundo fator, nenhuma tela com dados abre, em nenhum aparelho.
10. O saldo devedor calculado pelo app bate com o da aba Imóvel da planilha para a mesma data, e o valor do consórcio bate com o extrato da carta.

## Dúvidas em aberto

Nenhuma. Especificação fechada em 30/11/2026.

Decisões tomadas em 30/11/2026

1. Compras parceladas consomem uma parcela por mês a partir do mês da compra.
2. Os recebimentos da FPSV caem no BTG e os do empréstimo aos sócios no C6.
3. O rendimento das aplicações é comparado com o CDI do mês.
4. Haverá cópia de segurança semanal no Google Drive.
5. O app roda no servidor VPS de Rodrigo na Hostinger, com Ubuntu 24.04.
6. Os recebimentos do empréstimo aos sócios ficam fora do limite e reservados para amortização extraordinária do financiamento, em lotes de R$ 20.000.
7. O app usará subdomínio de um domínio pessoal novo registrado na Hostinger, e não domínio do escritório.
8. Imóvel e consórcio entram como patrimônio, não como despesa (decisão de 04/12/2026). O consórcio é pago no cartão e o valor inicial vem do extrato da carta.
