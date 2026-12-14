# schema da política

```yaml
version: 1
platform: { context_yellow_ratio: 0.4 }
rules:
  - id: kebab-case-id          # obrigatório, único
    kind: constraint|protocol  # obrigatório
    title: rótulo curto        # obrigatório
    text: regra em uma linha   # obrigatório
    mechanism: instruction|hook|tool
    observe:
      metric: nome             # exigido por convenção
      expect: 0
      bind:                    # opcional: torna a regra verificável por máquina
        type: <predicate>
        ...opções do critério
```

## Critérios

| tipo | opções | veredito |
|---|---|---|
| `regex` | `sources` (`commands`/`fileWrites`), `pattern`, `target` (`cmd`/`content`/`path`), `skeleton`, `excludeLocalUrl`, `requireWrite`, `requireApproval`, `requireUserPermit` | acerta e não há permissão → violação; varreu amostras e teve 0 acertos → aprovado |
| `path-boundary` | `pattern`, `requireApproval`, `requireUserPermit` | alvo sai do cwd da sessão e não há aprovação → violação |
| `field-presence` | `ext`, `fields`, `pathPattern`, `excludePath`, `legacyDays` | arquivo sem o campo → violação; legacy só conta, não julga |
| `sequence-order` | `taskPattern`, `first`, `then`, `minSamples` | não buscou antes → violação; amostra insuficiente → desconhecido |
| `count-threshold` | `consecutiveFailures`, `minSamples` | depois de falhas consecutivas ainda tenta de novo → violação |
| `requires` | `ifPathPattern`, `ifContentPattern` | fez X sem Y → violação |
| `turn-condition` | `ifTurnCallMin`, `thenPattern` | tarefa longa sem ação de fechamento → violação |
| `duration` | `minMinutes` | bloqueio acima do limite e sem segundo plano → violação |
| `metric` | `key`, `op`, `threshold` | métrica da plataforma fora do limite → violação |

## Contrato

- Regra sem `bind` é sempre `unknown` (regra semântica deve assumir que não dá para julgar)
- `unknown` não pode ser lido como `pass`
- Toda violação precisa apontar de volta para `seq` ou caminho de arquivo
