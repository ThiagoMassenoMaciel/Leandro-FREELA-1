import React from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { useState } from "react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";

import ModalFormContato from "./ModalFormContato";
import ModalFormContatoEnviado from "./ModalFormContatoEnviado";

const Header = ({ suaveTransicao }) => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const [showModal, setShowModal] = useState(false); // Novo estado para modal

  // Estado para o modal do formulário de contato
  const [showModalFormContato, setShowModalFormContato] = useState(false);

  // 2. Novos estados para controlar o modal de sucesso na tela inteira
  const [showModalEnviado, setShowModalEnviado] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState("");

  const exibirFormularioNoModal1 = () => {
    setShowModal(true); // Abre o modal
  };
  const exibirFormularioNoModal = () => {
    setShowModalFormContato(true); // Abre o modal
  };

  const AfterClicked = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // 3. Função que será acionada quando o formulário for enviado com sucesso
  const handleFormContatoSucessoEnvio = (mensagem) => {
    setShowModalFormContato(false); // Fecha o modal do formulário
    setMensagemSucesso(mensagem); // Define a mensagem do backend
    setShowModalEnviado(true); // Abre o modal de sucesso ocupando toda a viewport
  };

  return (
    <>
      {/* Modal do Formulário - Passamos a função handleSucessoEnvio como prop */}
      {showModalFormContato && (
        <ModalFormContato
          onClose={() => setShowModalFormContato(false)}
          onSucessoo={handleFormContatoSucessoEnvio}
        />
      )}

      {/* Modal de Sucesso - Renderizado na raiz do Header para ocupar toda a tela */}
      {showModalEnviado && (
        <ModalFormContatoEnviado
          onClose={() => setShowModalEnviado(false)}
          mensage={mensagemSucesso}
          zIndex={10}
          url_link={[
            "https://wa.me/5585988902400",
            "https://www.instagram.com/",
            "https://www.facebook.com/",
          ]}
          name_link={["Whatsapp", "Instagram", "Facebook"]}
        />
      )}
      <header
        className={`fixed top-0 left-0 z-50 flex w-full items-center justify-between bg-white px-[24px] py-1 text-black drop-shadow-md md:px-[34px] lg:px-[44px] ${suaveTransicao}`}
      >
        <Link to="/" className="no-underline">
          <img
            src={logo}
            alt="logo"
            className="transition-all hover:scale-105"
          />
        </Link>

        <ul className="hidden items-center gap-4 text-base md:flex">
          <li className="cursor-pointer p-1 transition-all hover:bg-gray-900 hover:text-white">
            <Link onClick={() => AfterClicked()} to="/">
              Home
            </Link>
          </li>
          <li className="cursor-pointer p-1 transition-all hover:bg-gray-900 hover:text-white">
            <Link onClick={() => AfterClicked()} to="/sobre">
              Sobre
            </Link>
          </li>
          <li className="cursor-pointer p-1 transition-all hover:bg-gray-900 hover:text-white">
            <Link onClick={() => AfterClicked()} to="/servicos">
              Serviços
            </Link>
          </li>
          <li className="cursor-pointer p-1 transition-all hover:bg-gray-900 hover:text-white">
            <Link onClick={() => AfterClicked()} to="/galerias">
              Galeria de Casos
            </Link>
          </li>
          <li className="cursor-pointer p-1 transition-all hover:bg-gray-900 hover:text-white">
            <Link onClick={() => AfterClicked()} to="/blogs">
              Blog
            </Link>
          </li>
        </ul>
        {/*rounded-md*/}
        <button
          className="bg-black p-2 text-white hover:bg-gray-600"
          onClick={() => exibirFormularioNoModal()}
        >
          Entrar em contato
        </button>

        <div className="cursor pointer flex items-center justify-center text-center text-5xl md:hidden">
          {/* Icons for mobile menu toggle */}

          {isMenuOpen ? (
            <FontAwesomeIcon
              icon={faXmark}
              className="cursor-pointer text-[30px]"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            />
          ) : (
            <FontAwesomeIcon
              icon={faBars}
              className="cursor-pointer text-[30px]"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            />
          )}
        </div>
        {/* Mobile Menu */}
        {isMenuOpen && (
          <ul className="absolute top-16 left-0 flex w-full flex-col items-center gap-4 bg-white py-4 text-black md:hidden">
            <li className="cursor-pointer rounded-md p-1 transition-all hover:bg-gray-900 hover:text-white">
              <Link onClick={() => AfterClicked()} to="/">
                Home
              </Link>
            </li>
            <li className="cursor-pointer rounded-md p-1 transition-all hover:bg-gray-900 hover:text-white">
              <Link onClick={() => AfterClicked()} to="/sobre">
                Sobre
              </Link>
            </li>
            <li className="cursor-pointer rounded-md p-1 transition-all hover:bg-gray-900 hover:text-white">
              <Link onClick={() => AfterClicked()} to="/servicos">
                Serviços
              </Link>
            </li>
            <li className="cursor-pointer rounded-md p-1 transition-all hover:bg-gray-900 hover:text-white">
              <Link onClick={() => AfterClicked()} to="/galerias">
                Galeria de Casos
              </Link>
            </li>
            <li className="cursor-pointer rounded-md p-1 transition-all hover:bg-gray-900 hover:text-white">
              <Link onClick={() => AfterClicked()} to="/blogs">
                Blog
              </Link>
            </li>
          </ul>
        )}
      </header>
    </>
  );
};

export default Header;
