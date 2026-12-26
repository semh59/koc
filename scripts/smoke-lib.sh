#!/bin/bash
# Shared by smoke.sh and smoke-release.sh (sourced): intro skip and failure diagnostics.
# A fresh install shows the intro and schedules nothing until it is finished (permission is asked after it): the smoke skips it like a user would, by tapping "Şimdilik geç" found in the UI tree.
# The button sits at the bottom of the welcome page: when its bounds are below the screen (or not yet exposed in the UI dump) the page is scrolled first (a tap outside the display does nothing), and the tap is verified by the text being gone.
ui_dump() { adb shell uiautomator dump /sdcard/nw_ui.xml >/dev/null 2>&1; adb shell cat /sdcard/nw_ui.xml 2>/dev/null | tr -d "\r" | tr ">" "\n"; }
ui_texts() { ui_dump | grep -oE ' (text|content-desc)="[^"]+"' | sort -u | tr "\n" "|"; echo; }
ui_texts_from() { printf '%s\n' "$1" | grep -oE ' (text|content-desc)="[^"]+"' | sort -u | tr "\n" "|"; echo; }
_nw_skip_scrolls=0
scroll_down() {
  local w="$1" h="$2"
  adb shell input keyevent 93 >/dev/null 2>&1 || true
  if [ -n "$w" ] && [ -n "$h" ]; then
    adb shell input swipe $((w / 10)) $((h * 4 / 5)) $((w / 10)) $((h / 5)) 500
  fi
  sleep 1
}
skip_intro() {
  local xml b h w cy skip_re welcome_re skip_node
  skip_re='Şimdilik geç|Skip for now'
  welcome_re="NeoWell'e hoş geldin|Welcome to NeoWell|Yedeğim var|I have a backup"
  xml=$(ui_dump)
  # Already on the home screen (only if the skip button is not present).
  if ! printf '%s\n' "$xml" | grep -qE "$skip_re"; then
    printf '%s\n' "$xml" | grep -qE 'Bugün|Today' && return 0
  fi
  read w h <<< "$(adb shell wm size | grep -oE '[0-9]+x[0-9]+' | tail -1 | tr 'x' ' ')"
  skip_node=$(printf '%s\n' "$xml" | grep -E "$skip_re" | head -1)
  b=$(printf '%s\n' "$skip_node" | grep -oE '\[[0-9]+,[0-9]+\]\[[0-9]+,[0-9]+\]' | head -1 | grep -oE '[0-9]+')
  if [ -z "$b" ]; then
    # If the welcome screen is visible but the bottom skip button is clipped from the UI tree, scroll down and retry.
    if printf '%s\n' "$xml" | grep -qE "$welcome_re" && [ -n "$w" ] && [ -n "$h" ]; then
      _nw_skip_scrolls=$((_nw_skip_scrolls + 1))
      if [ "$_nw_skip_scrolls" -le 5 ] || [ $((_nw_skip_scrolls % 15)) -eq 0 ]; then
        echo "skip_intro: no bounds (wm=${w}x${h}) node=${skip_node:-none}"
      fi
      scroll_down "$w" "$h"
    fi
    return 1
  fi
  set -- $b
  cy=$(( ($2 + $4) / 2 ))
  if [ "$cy" -le 0 ] || { [ -n "$h" ] && [ "$cy" -ge $(( h - 40 )) ] && { [ "$_nw_skip_scrolls" -lt 3 ] || [ "$cy" -ge $(( h - 4 )) ]; }; }; then
    _nw_skip_scrolls=$((_nw_skip_scrolls + 1))
    if [ "$_nw_skip_scrolls" -le 5 ] || [ $((_nw_skip_scrolls % 15)) -eq 0 ]; then
      echo "skip_intro: edge/hidden bounds (wm=${w}x${h} b=$1,$2,$3,$4 cy=$cy), scrolling"
    fi
    scroll_down "$w" "$h"
    return 1
  fi
  echo "UI before tap: $(ui_texts_from "$xml")"
  adb shell input tap $(( ($1 + $3) / 2 )) $cy
  sleep 2
  xml=$(ui_dump)
  printf '%s\n' "$xml" | grep -qE "$skip_re" && return 1
  echo "UI after tap: $(ui_texts_from "$xml")"
  return 0
}
# Diagnostics printed when the reminder alarms do not appear.
alarm_diag() {
  echo "--- wm size: $(adb shell wm size | tr '\r\n' ' ')"
  echo "--- skip node: $(ui_dump | grep -E 'Şimdilik geç|Skip for now' | head -3)"
  echo "--- UI texts"; ui_texts
  echo "--- dumpsys notification"; adb shell dumpsys notification | head -40
  echo "--- logcat (NW-/console), last 60"; adb logcat -d | grep -E "NW-|Capacitor/Console" | tail -60
  echo "--- alarm count: $(adb shell dumpsys alarm | grep -cE 'RTC_WAKEUP.*com.neowell.app')"
  echo "--- dumpsys alarm, com.neowell.app lines (first 10)"; adb shell dumpsys alarm | grep com.neowell.app | head -10
}
