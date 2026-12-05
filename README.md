# Automatic Media Converter

[English](#english) | [Português brasileiro](#português-brasileiro)

## English

This module automatically converts supported image and audio uploads to **.webp** and **.ogg**, helping improve loading times when rendering images or playing audio.

Conversion happens **before uploading**, sending only the converted file to Foundry VTT. No external services or runtime dependencies are required.

### AI Disclosure

The scripts and software code in this module may be entirely AI-generated and have been reviewed by me, a final-year Information Systems student.

### Installation

In Foundry's setup screen, open **Add-on Modules → Install Module**, paste the following **Manifest URL**, and install:

```text
https://github.com/Lucas-MFS/FVTT-automatic-media-converter/releases/latest/download/module.json
```

Enable the module in your world. Options are available under **Settings → Configure Settings → Automatic Media Converter**, using Foundry's native controls and styles.

For a manual installation, copy `module.json`, `scripts/`, `lang/`, and `LICENSE` to `{userData}/Data/modules/automatic-media-converter/`, restart Foundry, and enable the module in your world.

Intended compatibility: Foundry 13–14. The server owner has confirmed image uploads, audio conversion, and processing notices in Foundry 13 Build 351. WAV/Ogg conversion has also been tested in a real Chromium browser. The broader compatibility checks below and Foundry 14 testing are still pending.

### How it works

- `map.png` becomes `map.webp`; `music.mp3` becomes `music.ogg`. Image dimensions and transparency are preserved. Metadata is not preserved.
- The module wraps `foundry.applications.apps.FilePicker.implementation.upload`, preserving the destination folder, source, bucket, options, permissions, and response. Returned paths point to the converted file. Persistent uploads are covered when they delegate to this method.
- It runs on clients with the module enabled while a world is open. It does not cover the setup screen, direct server access, or modules using their own upload transport. It does not enforce a server upload policy.
- Existing WebP, Ogg, and Opus files pass through without re-encoding. Videos and other documents remain unchanged. Disabling automatic conversion allows original files to be uploaded.
- It does not convert older files or delete existing originals. Filename collisions follow Foundry's or the storage provider's behavior: `map.png` and `map.jpg` produce the same destination filename.
- Static JPEG/PNG images and audio that the browser can decode are the main supported inputs. GIF files and detected PNG/AVIF animations are blocked to avoid losing animation. Other formats depend on browser support.
- Audio uses Opus in a real Ogg container at 48 kHz, with mono or stereo channels. It requires WebCodecs/Opus support and encoder initialization metadata. Use an updated Chromium browser over HTTPS or localhost. Unsupported browsers block audio uploads with a message.
- Any conversion failure blocks the upload rather than sending the original file. The user's local file remains intact.
- The default input limit is 100 MB. Audio is decoded in memory and can use much more memory than its compressed file size. Large images also consume memory. Lossy conversion can produce larger files in some cases.
- Persistent native notifications explain that large files, especially audio, may take a few minutes. The message changes when the converted file starts uploading and is removed when the operation completes or fails. Notifications are available in English and Brazilian Portuguese.

### Testing

Run `node --test` with Node.js 22 or later. Automated tests do not replace testing in a browser and Foundry.

The optional `tests/browser-audio.test.js` test uses Playwright and an installed Chromium browser to convert mono/stereo WAV files, including resampling and a 5 ms clip. It decodes the generated Ogg and checks channels, duration, and signal fidelity. To run it, set `PLAYWRIGHT_MODULE` to the Playwright package path and `AMC_BROWSER_EXECUTABLE` to the Chromium/Edge executable path. Without these variables, this test is skipped.

Manual checks for broader validation in Foundry 13 and 14:

1. Upload JPEG and transparent PNG files as a GM and as a player with upload permission; check appearance, returned paths, and the absence of originals on the server.
2. Upload mono/stereo MP3 and WAV files; check Ogg playback, the beginning and end of the audio, and duration in playlists.
3. Use uploads in actors and scenes and check references after reloading.
4. Test corrupt files, GIF files, the size limit, and a browser without WebCodecs; no original should reach the server.
5. Check S3 buckets, persistent storage, and compatibility with other upload modules in the installation.

### Changelog

- **0.1.2:** Added persistent native notifications during conversion and upload, in Brazilian Portuguese and English.
- **0.1.1:** Fixed audio encoder configuration in Chromium. The browser provides Opus packets and the module builds the Ogg container, without requesting the unsupported Ogg encoder output format.

### License

Author: **Lucas M**. Distributed under the [MIT License](LICENSE).

### Official references

- [Module development and manifests](https://foundryvtt.com/article/module-development/)
- [FilePicker v13](https://foundryvtt.com/api/v13/classes/foundry.applications.apps.FilePicker.html)
- [FilePicker v14](https://foundryvtt.com/api/v14/classes/foundry.applications.apps.FilePicker.html)
- [Native settings](https://foundryvtt.com/api/v13/interfaces/foundry.types.SettingConfig.html)
- [WebCodecs Opus](https://www.w3.org/TR/webcodecs-opus-codec-registration/)
- [Ogg Opus RFC 7845](https://www.rfc-editor.org/rfc/rfc7845)

## Português brasileiro

Converte imagens para WebP e áudio para Ogg/Opus **antes do upload**, enviando somente o resultado ao Foundry. Sem serviços externos ou dependências.

### Instalação

Na tela de configuração do Foundry, abra **Add-on Modules → Install Module** e use a **Manifest URL**:

```text
https://github.com/Lucas-MFS/FVTT-automatic-media-converter/releases/latest/download/module.json
```

Ative o módulo no mundo. As opções ficam em **Configurações → Configurar opções → Automatic Media Converter**, usando controles e CSS nativos.

Para instalação manual, copie `module.json`, `scripts/`, `lang/` e `LICENSE` para `{userData}/Data/modules/automatic-media-converter/`, reinicie o Foundry e ative o módulo no mundo.

Compatibilidade pretendida: Foundry 13–14. O responsável pelo servidor confirmou uploads de imagens, conversão de áudio e avisos de processamento no Foundry 13 Build 351. Conversão WAV/Ogg também validada em navegador Chromium real. As verificações mais amplas abaixo e os testes no Foundry 14 ainda estão pendentes.

Versão 0.1.1: corrige a configuração do codificador de áudio no Chromium. O navegador fornece pacotes Opus e o módulo monta o contêiner Ogg, sem solicitar o formato de saída Ogg não suportado pelo codificador.

Versão 0.1.2: exibe avisos nativos persistentes durante a conversão e o envio, em português brasileiro e inglês. O aviso informa que arquivos grandes podem levar alguns minutos e é removido quando o processo termina ou falha.

### Funcionamento

- `mapa.png` vira `mapa.webp`; `musica.mp3` vira `musica.ogg`. Dimensões e transparência das imagens são mantidas. Metadados não são preservados.
- Envolve `foundry.applications.apps.FilePicker.implementation.upload`, preservando pasta, origem, bucket, opções, permissões e resposta. Caminhos devolvidos apontam para o arquivo convertido. Upload persistente é coberto quando delega a esse método.
- Funciona nos clientes com o módulo ativo e mundo aberto. Não cobre setup, acesso direto ao servidor nem módulos que usem transporte próprio. Não é imposição no servidor.
- WebP, Ogg e Opus existentes passam sem recodificação. Vídeos e outros documentos passam intactos. Desativar a opção permite enviar originais.
- Não converte arquivos antigos nem apaga originais existentes. Colisões de nomes seguem o comportamento do Foundry/provedor: `mapa.png` e `mapa.jpg` têm o mesmo destino.
- Foco em JPEG/PNG estáticos e áudio decodificável pelo navegador. GIF e animações PNG/AVIF detectadas são bloqueados para evitar perda da animação. Outros formatos dependem do navegador.
- Áudio: Opus em Ogg verdadeiro, 48 kHz, mono/estéreo. Requer navegador com WebCodecs/Opus e metadados de inicialização disponíveis; use Chromium atualizado por HTTPS ou localhost. Sem suporte, bloqueia o envio com mensagem.
- Qualquer falha de conversão bloqueia o envio, sem alternativa que envie o original. O arquivo local permanece intacto.
- Limite padrão de entrada: 100 MB. Áudio é decodificado na memória e pode ocupar muito mais memória que o arquivo comprimido. Imagens grandes também consomem memória. Conversão com perdas pode gerar arquivos maiores em alguns casos.
- Avisos nativos persistentes informam que arquivos grandes, especialmente áudios, podem levar alguns minutos. A mensagem muda quando o envio começa e é removida ao concluir ou falhar. Os avisos estão disponíveis em português brasileiro e inglês.

### Validação

Execute `node --test` com Node.js 22 ou superior. Testes automatizados não substituem validação no navegador/Foundry.

O teste opcional `tests/browser-audio.test.js` usa Playwright e um Chromium instalado para converter WAV mono/estéreo (incluindo reamostragem e um clipe de 5 ms), decodificar o Ogg gerado e conferir canais, duração e fidelidade do sinal. Para executá-lo, defina `PLAYWRIGHT_MODULE` como o caminho do pacote Playwright e `AMC_BROWSER_EXECUTABLE` como o caminho do executável Chromium/Edge. Sem essas variáveis, esse teste é ignorado.

Verificações manuais para validação mais ampla em Foundry 13 e 14:

1. Enviar JPEG e PNG transparente como GM e jogador autorizado; conferir visualização, caminho e ausência de original no servidor.
2. Enviar MP3 e WAV mono/estéreo; conferir reprodução, início, fim e duração do Ogg em playlists.
3. Usar uploads em atores e cenas e conferir referências após recarregar.
4. Testar arquivos corrompidos, GIF, limite de tamanho e navegador sem WebCodecs; nenhum original deve chegar ao servidor.
5. Validar bucket S3, armazenamento persistente e compatibilidade com módulos de upload da instalação.

### Licença

Autor: **Lucas M**. Distribuído sob a [licença MIT](LICENSE).

### Referências oficiais

- [Módulos e manifesto](https://foundryvtt.com/article/module-development/)
- [FilePicker v13](https://foundryvtt.com/api/v13/classes/foundry.applications.apps.FilePicker.html)
- [FilePicker v14](https://foundryvtt.com/api/v14/classes/foundry.applications.apps.FilePicker.html)
- [Configurações nativas](https://foundryvtt.com/api/v13/interfaces/foundry.types.SettingConfig.html)
- [WebCodecs Opus](https://www.w3.org/TR/webcodecs-opus-codec-registration/)
- [Ogg Opus RFC 7845](https://www.rfc-editor.org/rfc/rfc7845)
