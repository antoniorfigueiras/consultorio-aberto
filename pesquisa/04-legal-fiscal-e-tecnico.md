# Legal, fiscal e técnico

Notas da pesquisa. Não substituem um contabilista nem um advogado. A revisão jurídica antes de abrir (publicidade em saúde, comércio eletrónico, livro de reclamações e Código Deontológico de 2024) está em `06-revisao-juridica.md`.

## Fiscal (trabalhador independente, a acumular com o emprego)

- **IVA:** isenção do art. 53.º do CIVA até 15.000€ por ano. Acima disso, cobra-se 23%.
- **Os psicólogos estão isentos de IVA (art. 9.º) e não o recuperam.** Por isso, define preços finais que já aguentem o IVA quando passares o limite.
- **Segurança Social:** há isenção por acumulação com trabalho por conta de outrem quando o rendimento relevante fica abaixo de 4 vezes o IAS. Confirmar o valor.
- **Atualizado a 6/11/2026 em `13-atividade-conta-e-pagamentos.md`** (o código da atividade e o coeficiente 0,35, a isenção da Segurança Social, os pagamentos por conta e o que muda no ordenado).
- **IRS:** estes rendimentos somam ao salário. Conforme a atividade e o coeficiente, podem pesar entre 10% e 30% da faturação. Confirmar com um contabilista.
- **Faturas:** com poucos clientes, as faturas-recibo do Portal das Finanças chegam. Com mais volume, usa um programa de faturação certificado. Planos anuais reduzem o número de faturas.
- **Faturação alta (~3.000€/mês ou mais):** fala com um contabilista sobre abrir uma empresa.

## Contrato de trabalho

- O código que fazes no emprego pertence à empresa. Não o reutilizes aqui: tudo neste projeto é teu (o código, as contas, o email e o equipamento).
- Lê o contrato antes de começar, para ver se tem cláusula de exclusividade ou de não concorrência.

## RGPD

- Os sites do kit de arranque não guardam dados de pacientes. É o risco mais baixo.
- Os formulários de contacto e os botões de WhatsApp precisam de um aviso de privacidade no site do cliente. Vai no kit.
- **PsicoMétrica:** as respostas a escalas são dados de saúde (categoria especial).
  - É preciso um acordo de subcontratante com cada psicólogo e uma avaliação de impacto.
  - A encriptação de ponta a ponta reduz muito o risco (caso EDPS contra SRB, 4 de setembro de 2025).

## Dispositivos médicos (só para a PsicoMétrica)

- Segundo a MDCG 2019-11 (rev. 1, junho de 2025), software que apoia decisões de diagnóstico ou terapêuticas é da classe IIa ou superior (regra 11).
- Para ficar de fora: descrever as pontuações sem interpretar, sem alertas clínicos automáticos e sem texto de diagnóstico.
- Pedir um parecer jurídico antes de cobrar.

## Licenças das escalas (só para a PsicoMétrica)

| Escala | Situação |
|---|---|
| PHQ-9, GAD-7 | Versões portuguesas validadas. Historicamente de uso livre (Pfizer). Confirmar os termos atuais |
| WHO-5 | Da OMS desde 2024, de acesso aberto |
| EADS-21, SWLS (versões portuguesas) | Pedir autorização escrita aos autores |
| PSS-10 | O uso comercial exige autorização e pagamento |
| COPSOQ | O uso comercial é proibido sem acordo |

## Alojamento e pagamentos

- **Vercel:** o plano grátis (Hobby) não permite uso comercial.
- **Supabase:** o plano grátis suspende projetos sem atividade e não tem cópias de segurança diárias.
- **Sites estáticos** (kit de arranque): o alojamento é quase grátis.
- **Stripe:** ~1,5% + 0,25€ por pagamento com cartão europeu.
- **Multibanco:** é uma referência única e não serve para mensalidades automáticas. Prefere planos anuais, ou cartão e débito direto para os mensais.

## Marca e domínio

- **Domínios sem DNS a 26/10/2026:** consultorioaberto.pt, .com, .com.pt e .app, o que indica que estão livres. Confirmar no registo antes de comprar.
- **Já ocupados:** atendo.pt, consulto.pt, cuido.pt, agendacheia.pt e portaaberta.pt.
- **Pesquisa web:** não encontrei nenhuma marca "Consultório Aberto" em Portugal. Existe a "Consulta Aberta" do SNS, que é outra coisa.
- **Registo da marca no INPI:** pouco mais de 100€ por classe. Confirmar o valor.
- **Letras:** Fraunces e Inter têm licença SIL Open Font License, livre e com uso comercial.
