#!/bin/bash
in=$(cat); j(){ printf '%s' "$in"|jq -r "$1 // empty" 2>/dev/null; }
B=$'\e[38;5;75m' G=$'\e[38;5;71m' T=$'\e[38;5;73m' P=$'\e[38;5;141m' Y=$'\e[38;5;242m' D=$'\e[38;5;65m' R=$'\e[0m'
S="$Y │ $R"
m=$(j .model.display_name); c=$(j .context_window.used_percentage); c=${c%.*}
d=$(j .workspace.current_dir); d=${d:-$(j .cwd)}; e=$(j .effort.level)
l="$B${m:-Claude}$R${S}✍️ $G${c:-0}%$R$S$T${d##*/}$R"; [ -n "$e" ] && l+="$S${P}● $e$R"; echo "$l"
bar(){ p=${2%.*}; n=$(((p+5)/10)); ((n>10))&&n=10; f=; o=
 for((i=0;i<10;i++));do ((i<n))&&f+=●||o+=○;done
 printf '%-8s%s%s%s%s %s%4s%s' "$1" "$G" "$f" "$D" "$o" "$G" "$p%" "$R"
 [ -n "$3" ] && { w=$(date -r "$3" "+$4%-I:%M%p" 2>/dev/null||date -d "@$3" "+$4%-I:%M%p"); printf " ${Y}⟳$R %s" "$(echo "$w"|tr A-Z a-z)"; }
 echo; }
p=$(j .rate_limits.five_hour.used_percentage); [ -n "$p" ] && bar current "$p" "$(j .rate_limits.five_hour.resets_at)" ""
p=$(j .rate_limits.seven_day.used_percentage); [ -n "$p" ] && bar weekly "$p" "$(j .rate_limits.seven_day.resets_at)" "%b %-d, "
exit 0
