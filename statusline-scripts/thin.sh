#!/bin/bash
in=$(cat);j(){ printf '%s' "$in"|jq -r "$1 // empty" 2>/dev/null;}
E=$'\e';R="$E[0m";D="$E[38;5;240m";M="$E[38;5;245m";S="${D}  ·  ${R}"
k(){ if [ $1 -ge 80 ];then echo "$E[38;5;203m";elif [ $1 -ge 50 ];then echo "$E[38;5;214m";else echo "$E[38;5;114m";fi;}
m=$(j .model.display_name);c=$(j .context_window.used_percentage);c=${c%.*};c=${c:-0}
d=$(j .workspace.current_dir);d=${d:-$(j .cwd)};d=${d##*/};e=$(j .effort.level)
case $e in low)n=1 x=245;;medium)n=2 x=80;;high)n=3 x=141;;xhigh)n=4 x=177;;max)n=5 x=207;;*)n=0;;esac
l="$E[1;38;5;75m◆ ${m:-Claude}${R}${S}${M}ctx ${R}$(k $c)${c}%${R}"
[ -n "$d" ]&&l="${l}${S}$E[38;5;80m▸ ${d}${R}"
if [ $n -gt 0 ];then t=;for i in 1 2 3 4 5;do [ $i -le $n ]&&t="${t}●"||t="${t}○";done;l="${l}${S}$E[38;5;${x}m${t} ${e}${R}";fi
echo "$l"
P=(" " ▏ ▎ ▍ ▌ ▋ ▊ ▉)
bar(){ p=${2%.*};p=${p:-0};[ $p -gt 100 ]&&p=100;u=$(((p*96+50)/100));[ $u -lt 1 ]&&[ $p -gt 0 ]&&u=1
 f=$((u/8));q=$((u%8));b=;r=;for((i=0;i<f;i++));do b="${b}█";done;[ $q -gt 0 ]&&b="${b}${P[$q]}"&&f=$((f+1))
 for((i=f;i<12;i++));do r="${r}─";done;C=$(k $p)
 o="${M}${1}${R} ${C}${b}${R}$E[38;5;250m${r}${R} ${C}$(printf '%3s' $p)%${R}"
 if [ -n "$3" ];then w=$(date -r $3 "+$4%-I:%M%p"|tr A-Z a-z);s=$(($3-$(date +%s)))
  if [ $s -gt 86400 ];then a="$((s/86400))d $((s%86400/3600))h";elif [ $s -gt 0 ];then a="$((s/3600))h $((s%3600/60))m";else a=;fi
  o="${o}  ${D}↻${R} ${w}";[ -n "$a" ]&&o="${o} ${D}(in ${a})${R}";fi
 echo "$o";}
p=$(j .rate_limits.five_hour.used_percentage);[ -n "$p" ]&&bar current $p "$(j .rate_limits.five_hour.resets_at)" ""
p=$(j .rate_limits.seven_day.used_percentage);[ -n "$p" ]&&bar "weekly " $p "$(j .rate_limits.seven_day.resets_at)" "%a %b %-d, "
exit 0
