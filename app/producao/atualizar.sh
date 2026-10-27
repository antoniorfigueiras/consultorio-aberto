#!/bin/sh
# Atualiza a app no servidor: vai buscar a versão nova ao GitHub, instala, compila e reinicia.
# Uso, como root:   sh /srv/consultorio-aberto/app/producao/atualizar.sh
#
# Enquanto compila (um ou dois minutos), a app pode dar erros. Os sites com domínio próprio ficam sempre no ar:
# o Caddy serve-os sem a app.
set -e

cd /srv/consultorio-aberto
sudo -u consultorio git pull --ff-only

cd app
sudo -u consultorio npm ci
sudo -u consultorio npm run build
systemctl restart consultorio-aberto

echo
echo "App atualizada."
echo "Se mudaste os modelos dos sites (modelos/), carrega em «Voltar a publicar todos os sites», no painel."
