<x-mail::message>
# Olá, {{ $usuario->name }}!

Recebemos um pedido para redefinir a senha do seu acesso ao Gabinete PG (usuário **{{ $usuario->login }}**).

<x-mail::button :url="$url">
Criar uma nova senha
</x-mail::button>

Este link vale por {{ $minutos }} minutos e só pode ser usado uma vez.

Se você não pediu a redefinição, ignore este e-mail: a sua senha continua a mesma.
</x-mail::message>
