"use strict";

module.exports = {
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

        const emailDestinatario =
          process.env.GMAIL_DEFAULT_FROM || "umteste919@gmail.com";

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

            await strapi
              .plugin("email")
              .service("email")
              .send({
                to: emailDestinatario,
                from: emailDestinatario,
                subject: `Ficha Jurídica de Consulta - ${formCompleto.nome || "Novo Cliente"}`,
                html: htmlCorpoEmail,
                attachments: [
                  {
                    filename: arquivoPdf.name || `Ficha_Consulta.pdf`,
                    path: caminhoAbsolutoPdf,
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

      /* tentativa anterior CONSEGUI ENVIAR EMAILS FALTAVA SO RENDERIZAR TUDO HTML TITULO E RESUMO DO BLOG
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
          console.log(`[STRAPI DEBUG] Post publicado. Buscando inscritos...`);

          // Extraindo DIRETAMENTE do result, como no seu código original index_3.js
          const titulo =
            result.titulo_do_blog || result.titulo_caso_juridico || "";
          const resumo =
            result.resumo_do_assunto_do_blog ||
            result.resumo_desse_caso_juridico_no_max_13_palavras ||
            "";
          const slug = result.slug_do_blog || result.slug_caso_juridico || "";

          const baseUrl = process.env.FRONTEND_URL || "http://localhost:5173";
          const isBlog = context.uid.includes("blog");

          const urlPARAMETER = slug ? true : false;

          const link = `${baseUrl}/${isBlog ? `blog${urlPARAMETER ? "" : "s"}` : `galeria${urlPARAMETER ? "" : "s"}`}/${slug}`;

          console.log("\nlink:", link, "\n");

          const fromEMAIL = process.env.GMAIL_DEFAULT_FROM;

          strapi.db
            .query("api::inscritos-newsletter.inscritos-newsletter")
            .findMany({ select: ["email"] })
            .then(async (inscritos) => {
              if (!inscritos?.length) return;

              console.log(
                `[STRAPI DEBUG] Enviando aviso formatado para ${inscritos.length} cliente(s).`,
              );

              // O seu bloco HTML exato, agora envelopado nas tags para o Gmail renderizar as <div>
              const htmlNovoPost = `
                <!DOCTYPE html>
                <html>
                  <head>
                    <meta charset="utf-8">
                  </head>
                  <body style="background-color: #f9f9f9; padding: 20px;">
                    <div style="font-family: Arial, sans-serif; line-height:1.6; color:#222; max-width:600px; margin:0 auto; background-color: #ffffff; padding: 30px; border-radius: 8px; border: 1px solid #eaeaea;">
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
            })
            .catch((error) => {
              console.error(
                `[STRAPI DEBUG] Erro ao buscar inscritos no banco:`,
                error,
              );
            });
        }
      }
*/
      //tentativa de renderizar todo html titulo e resumo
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
            `[STRAPI DEBUG] Post publicado (Ação: ${context.action}). Buscando dados no banco...`,
          );

          // AQUI ESTÁ A SOLUÇÃO: Vamos direto ao banco de dados pelo documentId
          // Isso garante que puxaremos o texto real, independentemente do que veio no 'result' da ação publish
          strapi.db
            .query(context.uid)
            .findOne({
              where: { documentId: result.documentId },
            })
            .then((postCompleto) => {
              if (!postCompleto) return;

              // Extraindo as variáveis do postCompleto vindo fresquinho do banco de dados
              const titulo =
                postCompleto.titulo_do_blog ||
                postCompleto.titulo_caso_juridico ||
                "";
              const resumo =
                postCompleto.resumo_do_assunto_do_blog ||
                postCompleto.resumo_desse_caso_juridico_no_max_13_palavras ||
                "";
              const slug =
                postCompleto.slug_do_blog ||
                postCompleto.slug_caso_juridico ||
                "";

              const baseUrl =
                process.env.FRONTEND_URL || "http://localhost:5173";
              const isBlog = context.uid.includes("blog");

              const urlPARAMETER = slug ? true : false;
              const link = `${baseUrl}/${isBlog ? `blog${urlPARAMETER ? "" : "s"}` : `galeria${urlPARAMETER ? "" : "s"}`}/${slug}`;

              const fromEMAIL = process.env.GMAIL_DEFAULT_FROM;

              strapi.db
                .query("api::inscritos-newsletter.inscritos-newsletter")
                .findMany({ select: ["email"] })
                .then(async (inscritos) => {
                  if (!inscritos?.length) return;

                  console.log(
                    `[STRAPI DEBUG] Enviando aviso formatado para ${inscritos.length} cliente(s).`,
                  );

                  // Como as variáveis acima agora possuem o texto real, o JavaScript vai injetar
                  // os valores corretos dentro do seu HTML antes de enviar.
                  const htmlNovoPost = `
                  <!DOCTYPE html>
                  <html>
                    <head>
                      <meta charset="utf-8">
                    </head>
                    <body style="background-color: #f9f9f9; padding: 20px;">
                      <div style="font-family: Arial, sans-serif; line-height:1.6; color:#222; max-width:600px; margin:0 auto; background-color: #ffffff; padding: 30px; border-radius: 8px; border: 1px solid #eaeaea;">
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
                })
                .catch((error) => {
                  console.error(
                    `[STRAPI DEBUG] Erro ao buscar inscritos no banco:`,
                    error,
                  );
                });
            })
            .catch((error) => {
              console.error(
                `[STRAPI DEBUG] Erro na query de postCompleto:`,
                error,
              );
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
