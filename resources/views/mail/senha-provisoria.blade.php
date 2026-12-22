<x-mail::message>
# Olá, {{ $usuario->name }}!

Seu acesso ao Gabinete PG foi criado.

**Usuário:** {{ $usuario->login }}  
**Senha provisória:** `{{ $senha }}`

<x-mail::button :url="$url">
Entrar no Gabinete PG
</x-mail::button>

No primeiro acesso o sistema vai pedir que você crie uma nova senha. Enquanto isso não for feito, não é possível usar o sistema.

Não compartilhe esta senha com ninguém.
</x-mail::message>
