"use strict";

module.exports = {
  // O método register roda antes da aplicação ligar por completo.
  // É o lugar perfeito para injetarmos o Middleware do Document Service.

  register({ strapi }) {
    strapi.documents.use(async (context, next) => {
      // 1. RASTREADOR: Vai gritar no terminal toda vez que algo for salvo no banco
      console.log(
        `\n[STRAPI DEBUG] Ação: ${context.action} | Coleção: ${context.uid}`,
      );

      // 2. Executa a ação original no banco de dados e aguarda a resposta
      const result = await next();

      // Se a criação falhar no banco por qualquer motivo, o código para aqui
      if (!result) return result;

      console.log(
        `[STRAPI DEBUG] Ação concluída no banco. Documento gerado com ID: ${result.id}`,
      );
      console.log("\n\n");
      console.log(result);
      console.log("\n\n");

      // =========================================================================
      // LÓGICA NOVO: INTERCEPTAR FORMULÁRIO E ENVIAR EMAIL COM O ANEXO PDF
      // =========================================================================
      if (
        context.action === "create" &&
        context.uid.includes("formulario-inscricao")
      ) {
        console.log(
          `\n[STRAPI FORM] Novo formulário recebido! ID: ${result.id}. Processando anexo...`,
        );

        // O GMAIL_DEFAULT_FROM será usado como remetente e destinatário, conforme solicitado
        const emailDestinatario =
          process.env.GMAIL_DEFAULT_FROM || "umteste919@gmail.com";

        // Buscamos o registro novamente trazendo os metadados do arquivo anexado (populate)
        strapi
          .documents(context.uid)
          .findOne({
            documentId: result.documentId,
            populate: ["pdf_file"],
          })
          .then(async (formCompleto) => {
            const arquivoPdf = formCompleto?.pdf_file;

            if (!arquivoPdf || !arquivoPdf.url) {
              console.log(
                "[STRAPI FORM ERRO] Registro criado, mas nenhum arquivo PDF foi associado.",
              );
              return;
            }

            // Constrói o caminho absoluto do arquivo armazenado na pasta public do Strapi
            const path = require("path");
            const fs = require("fs");
            const caminhoAbsolutoPdf = path.join(
              process.cwd(),
              "public",
              arquivoPdf.url,
            );

            if (!fs.existsSync(caminhoAbsolutoPdf)) {
              console.error(
                `[STRAPI FORM ERRO] Arquivo físico não encontrado em: ${caminhoAbsolutoPdf}`,
              );
              return;
            }

            console.log(
              `[STRAPI FORM] Arquivo localizado com sucesso. Enviando e-mail para ${emailDestinatario}...`,
            );

            // CORREÇÃO: Envelopando o HTML original para os provedores de email não bloquearem
            const htmlCorpoEmail = `
            <!DOCTYPE html>
            <html>
              <body>
                <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #222; max-width: 600px;">
                  <h2 style="color: #111;">Nova Ficha de Consulta Recebida</h2>
                  <p>Olá, um novo cliente preencheu o formulário de triagem inicial no site institucional.</p>
                  <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;"/>
                  <p style="font-size: 13px; color: #666;">A ficha técnica completa detalhando as respostas coletadas foi gerada e encontra-se anexada a este e-mail em formato PDF.</p>
                </div>
              </body>
            </html>
        `;

            // Dispara o e-mail utilizando a API de e-mails oficial do Strapi 5
            await strapi
              .plugin("email")
              .service("email")
              .send({
                to: emailDestinatario,
                from: emailDestinatario, // Remetente e destinatário iguais conforme solicitado
                subject: `Ficha Jurídica de Consulta - ${formCompleto.nome || "Novo Cliente"}`,
                html: htmlCorpoEmail,
                attachments: [
                  {
                    filename: arquivoPdf.name || `Ficha_Consulta.pdf`,
                    path: caminhoAbsolutoPdf, // Passa o caminho físico para o Nodemailer ler o arquivo
                  },
                ],
              });

            console.log(
              `[SUCESSO] Notificação de consulta com o anexo PDF enviada para a caixa administrativa.`,
            );
          })
          .catch((err) => {
            const erroMensagem =
              err instanceof Error ? err.message : String(err);
            console.error(
              `[STRAPI FORM ERRO] Falha no processamento/envio do formulário:`,
              erroMensagem,
            );
          });
      }

      // =========================================================================
      // LÓGICA 2: EMAIL DE BOAS-VINDAS PARA A NEWSLETTER
      // =========================================================================
      if (context.action === "create" && context.uid.includes("inscrito")) {
        const emailInscrito = result.email;

        if (emailInscrito) {
          console.log(
            `[STRAPI DEBUG] Disparando email de boas-vindas para: ${emailInscrito}`,
          );

          const fromEMAIL = process.env.GMAIL_DEFAULT_FROM;

          // CORREÇÃO: Envelopando o HTML original
          const htmlBoasVindas = `
            <!DOCTYPE html>
            <html>
              <body>
                <div style="font-family: Arial, sans-serif; line-height:1.8; color:#222; max-width:600px; margin:0 auto;">
                  <h1 style="color:#111; margin-bottom:24px;">Bem-vindo à Newsletter do advogado Leandro Viana! 🎉</h1>
                  <p style="font-size:16px; margin-bottom:16px;">
                    Olá! Obrigado por se inscrever na minha newsletter jurídica.
                  </p>
                  <p style="font-size:16px; margin-bottom:16px;">
                    A partir de agora, você receberá atualizações exclusivas, dicas jurídicas e os últimos artigos diretamente no seu email.
                  </p>
                  <p style="margin:24px 0;">
                    <a href="${process.env.FRONTEND_URL || "http://localhost:5173"}/blogs" 
                       style="background:#111;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;display:inline-block;">
                      Explorar Blog
                    </a>
                  </p>
                  <hr style="border:none;border-top:1px solid #ddd;margin:32px 0;">
                  <p style="font-size:12px;color:#666;">Se você não se inscreveu, ignore este email.</p>
                </div>
              </body>
            </html>
          `;

          strapi
            .plugin("email")
            .service("email")
            .send({
              to: emailInscrito,
              from: fromEMAIL,
              subject: "Bem-vindo à Newsletter Jurídica!",
              html: htmlBoasVindas,
            })
            .then(() =>
              console.log(`[SUCESSO] Email enviado para ${emailInscrito}!`),
            )
            .catch((err) =>
              console.error(
                `[ERRO NODEMAILER]:`,
                err instanceof Error ? err.message : String(err),
              ),
            );
        }
      }

      // =========================================================================
      // 3. AVISO DE NOVO POST PARA INSCRITOS
      // =========================================================================
      if (
        context.uid.includes("blog") ||
        context.uid.includes("casos-juridico")
      ) {
        const publishedNow =
          (context.action === "create" && !!result.publishedAt) ||
          (context.action === "update" && !!result.publishedAt) ||
          context.action === "publish";

        if (publishedNow) {
          console.log(
            `[STRAPI DEBUG] Post publicado. Buscando dados completos do banco...`,
          );

          // Utilizando exatamente a extração de dados do seu index_3.js original
          const titulo =
            result.titulo_do_blog || result.titulo_caso_juridico || "";
          const resumo =
            result.resumo_do_assunto_do_blog ||
            result.resumo_desse_caso_juridico_no_max_13_palavras ||
            "";
          const slug = result.slug_do_blog || result.slug_caso_juridico || "";

          const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
          const isBlog = context.uid.includes("blog");
          const link = `${baseUrl}/${isBlog ? "blogs" : "galerias"}/${slug}`;
          const fromEMAIL = process.env.GMAIL_DEFAULT_FROM;

          strapi.db
            .query("api::inscritos-newsletter.inscritos-newsletter")
            .findMany({ select: ["email"] })
            .then(async (inscritos) => {
              if (!inscritos?.length) return;

              console.log(
                `[STRAPI DEBUG] Enviando aviso formatado para ${inscritos.length} cliente(s).`,
              );

              // CORREÇÃO: Seu bloco HTML exato, agora protegido pelas tags html/body
              const htmlNovoPost = `
              <!DOCTYPE html>
              <html>
                <body>
                  <div style="font-family: Arial, sans-serif; line-height:1.6; color:#222; max-width:600px; margin:0 auto; background-color: #ffffff;">
                    <h2 style="margin:0 0 12px 0; color: #111;">${titulo}</h2>
                    <p style="margin:0 0 16px 0; font-size: 16px;">${resumo}</p>
                    <p style="margin:0 0 24px 0;">
                      <a href="${link}" style="background:#111; color:#fff; padding:12px 24px; border-radius:6px; text-decoration:none; display:inline-block; font-weight: bold;">
                        Ler post completo
                      </a>
                    </p>
                    <hr style="border:none; border-top:1px solid #ddd; margin:32px 0;">
                    <p style="font-size:12px; color:#666;">Você recebeu este e-mail porque se inscreveu na nossa newsletter.</p>
                    <h3 style="margin:0; color:#333;">Advogado Leandro Viana</h3>
                  </div>
                </body>
              </html>
            `;

              for (const { email } of inscritos) {
                try {
                  await strapi
                    .plugin("email")
                    .service("email")
                    .send({
                      to: email,
                      from: fromEMAIL,
                      subject: `Leandro Viana - Novo post publicado: ${titulo}`,
                      html: htmlNovoPost,
                    });
                } catch (err) {
                  console.error(
                    `[ERRO NODEMAILER] ao enviar para ${email}:`,
                    err instanceof Error ? err.message : String(err),
                  );
                }
              }
            });
        }
      }
      // Retorno obrigatório para o frontend
      return result;
    });
  },

  // O método bootstrap roda depois que a aplicação está totalmente ligada.
  bootstrap(/*{ strapi }*/) {},
};
