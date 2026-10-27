# PsicoMétrica

Produto para mais tarde, para vender aos psicólogos que já sejam clientes do Consultório Aberto.

## O plano original (resumo)

- **O que é:** plataforma para psicólogos aplicarem, cotarem e acompanharem escalas psicológicas. Não é agenda nem faturação.
- **Módulo A, painel do psicólogo:**
  - Pacientes por código.
  - Baterias de escalas.
  - Link ou QR code para o paciente responder.
  - Cotação automática, gráfico de evolução e alertas de risco.
  - Texto pronto para o relatório e PDF com o logótipo do psicólogo.
- **Módulo B, interface do paciente:** sem login, uma pergunta de cada vez.
- **Módulo C, expansão:** modo investigação (exportar para SPSS e jamovi) e modo empresas (riscos psicossociais).
- **Escalas no arranque:** EADS-21, PHQ-9, GAD-7, PSS-10, OLBI, SWLS.
- **Preços:**
  - Grátis até 5 avaliações por mês.
  - Pro a 15€/mês ou 144€/ano.
  - Clínica e empresas a 45€/mês.
  - Passe Tese a 25€ por semestre.
- **Técnica:** Next.js, Supabase (Frankfurt), Recharts, @react-pdf/renderer, Stripe.
- **Meta do plano:** ~1.260€/mês ao mês 12.

## Problemas encontrados

1. **Licenças.** As escalas não são todas de uso livre:
   - As versões portuguesas (EADS-21, SWLS) têm autores, e é preciso autorização escrita.
   - A PSS paga licença para uso comercial.
   - O COPSOQ proíbe uso comercial.
2. **Regulamento de dispositivos médicos (MDR).** Pontos de corte com interpretação, alertas de risco e texto clínico automático podem fazer da app um dispositivo médico de classe IIa (regra 11). Isso obriga a uma certificação cara.
3. **Dados de saúde (RGPD).** Os dados pseudonimizados continuam a ser dados pessoais. A chave guardada só no browser perde-se se o psicólogo limpar o browser.
4. **Custos irreais.** O plano grátis da Vercel não permite uso comercial. O Supabase grátis suspende o projeto sem atividade e não tem cópias de segurança. Conta com 60–100€/mês.
5. **IVA.** Os psicólogos estão isentos (art. 9.º) e não recuperam o IVA. Acima dos 15.000€/ano entram 23%.
6. **Pagamentos.** O Multibanco é uma referência única e não serve para cobrar mensalidades automaticamente.
7. **Plano empresas** a 45€/mês está muito barato. Uma avaliação para 100 pessoas vende-se por centenas ou milhares de euros.
8. **Passe Tese** é fraco: as universidades dão LimeSurvey ou Qualtrics de graça.
9. **Plano grátis:** 5 avaliações por mês chegam a muitos psicólogos.

## Mercado (estimativas)

| Etapa | Número |
|---|---|
| Membros da Ordem dos Psicólogos | ~26–30 mil |
| Área clínica e da saúde | ~14–16 mil |
| Com consultório privado | ~8–9 mil |
| Usam escalas com regularidade | ~3–4 mil |

## A versão tranquila

1. **O servidor não consegue ler nada.**
   - As respostas são encriptadas no telemóvel do paciente, com uma chave que só o psicólogo tem.
   - Os dados ficam no computador do psicólogo, com cópia de segurança encriptada.
   - O Tribunal de Justiça da UE decidiu em setembro de 2025 (caso EDPS contra SRB) que dados pseudonimizados podem não ser dados pessoais para quem não os consegue identificar. Confirmar com um advogado.
2. **Descrever, não interpretar.**
   - Mostrar as pontuações e a tabela publicada, com citação.
   - O alerta diz "Resposta diferente de 0 no item 9".
   - A interpretação fica com o psicólogo.
3. **Só escalas livres no arranque.**
   - PHQ-9 e GAD-7 (confirmar os termos atuais).
   - WHO-5 (da OMS desde 2024, de acesso aberto).
   - EADS-21 só depois de autorização escrita. PSS-10 fica de fora.
4. **Cortar o que dá trabalho.**
   - Sem planos de empresas, tese e clínica no arranque.
   - Só plano anual: 144€/ano, 99€ para fundadores, já com IVA pensado.
   - Pagamento uma vez por ano, com cartão ou referência Multibanco.
   - Alojamento entre 0 e 25€/mês.

| | Ano 1 | Ano 3 |
|---|---|---|
| Psicólogos pagantes | 30–60 | 200–350 |
| Média por mês | ~350–700€ | ~2.400–4.200€ |

## Teste antes de programar

1. Fazer um protótipo só com o PHQ-9: o link do paciente, as respostas, o gráfico de 3 sessões e o PDF.
2. Mostrá-lo a 15–20 psicólogos. Os clientes do Consultório Aberto são o melhor ponto de partida.
3. Propor o plano de fundador: 99€ pelo 1.º ano, com devolução se não ficar pronta em 3 meses.
4. **Sinal para avançar:** 10 pré-vendas (990€). Chegam para pagar o parecer jurídico e o 1.º ano de custos.

## Concorrência

- **Hogrefe Testsystem:** testes pagos da Hogrefe, a ~10–13€ por crédito.
- **Psychology Tools, NovoPsych e outras:** estão em inglês.
- **Corpora:** é brasileira.
