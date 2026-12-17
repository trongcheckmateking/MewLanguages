"""Build original visual stimuli for Paper 03. No third-party image inputs."""
from pathlib import Path

TARGET = Path(__file__).resolve().parents[1] / "dist/client/assets/p03"

SCENES = {
    "kitchen": (
        "#97b0a9", "#56453b",
        """<path d="M0 106h640M0 166h640M0 226h640M0 286h640M0 346h640
             M90 106v60m105-60v60m105-60v60m105-60v60m105-60v60
             M35 166v60m105-60v60m105-60v60m105-60v60m105-60v60m105-60v60
             M90 226v60m105-60v60m105-60v60m105-60v60m105-60v60"
             fill="none" stroke="#e7ede6" stroke-width="2" opacity=".72"/>
           <path d="M24 311h588l21 31H8z" fill="#cda37a"/>
           <rect y="341" width="640" height="18" fill="#a87655"/>
           <path d="M32 359h181v77H32zM231 359h181v77H231zM427 359h181v77H427z" fill="#536f67" stroke="#314e49" stroke-width="4"/>
           <path d="M108 374h37m158 0h37m158 0h37" stroke="#e7c98f" stroke-width="8" stroke-linecap="round"/>
           <ellipse cx="351" cy="326" rx="107" ry="13" fill="#433529" opacity=".28"/>
           <path d="M273 264q9 64 52 61h44q42-6 53-61z" fill="#164c68"/>
           <ellipse cx="347" cy="264" rx="75" ry="19" fill="#f7e7d3" stroke="#245b73" stroke-width="6"/>
           <path d="M282 275q7 24 26 35" fill="none" stroke="#5894a5" stroke-width="6" stroke-linecap="round"/>
           <path d="M73 49h223v99H73z" fill="#f5e8cf" stroke="#46645c" stroke-width="6"/>
           <path d="M185 49v99M82 90h209" stroke="#46645c" stroke-width="4"/>
        """,
    ),
    "park": (
        "#aabad0", "#616f4d",
        """<path d="M0 221q100-116 224 0 105-82 269-4 73-41 147-17v143H0z" fill="#7f9e79"/>
           <path d="M0 293q218-46 398 0 127 38 242 23v124H0z" fill="#cbbba1"/>
           <path d="M58 305V100m505 205V76" stroke="#4c403a" stroke-width="22"/>
           <path d="M23 161q-46-42 15-66-14-65 55-56 63 4 62 66 39 28 2 64zm497-29q-23-56 26-70-13-44 37-45 60-2 54 43 39 49-2 74z" fill="#628567"/>
           <path d="M249 335l10-88m217 88-12-88" stroke="#343c43" stroke-width="12"/>
           <path d="M242 218h234v18H242zm0 25h234v19H242zm-10 31h250v20H232z" fill="#8f603b" stroke="#70452e" stroke-width="3"/>
           <ellipse cx="348" cy="377" rx="183" ry="12" fill="#292b26" opacity=".22"/>
           <g fill="none" stroke="#233742" stroke-width="7"><circle cx="213" cy="329" r="51"/><circle cx="382" cy="329" r="51"/></g>
           <g stroke="#536268" fill="none" stroke-width="2"><path d="M162 329h102m-51-51v102m131-51h101m-63-51v102M178 292l72 72m0-72-72 72m167-72 74 74m0-74-74 74"/></g>
           <path d="M213 329l60-82 46 83h-106m60-82h80l-34 82 59-81m-27-10 31 90" fill="none" stroke="#a34336" stroke-width="8" stroke-linejoin="round"/>
           <path d="M263 236h33m54 11-1-29 24-12m-67 124h21" stroke="#35414b" stroke-width="7" stroke-linecap="round"/>
           <path d="M100 397h424" stroke="#f9eed5" stroke-width="3" stroke-dasharray="13 11" opacity=".76"/>
        """,
    ),
    "dock": (
        "#bbc2be", "#625a50",
        """<path d="M28 338V48h367v288m23 0V99h191v237" fill="#949d93" stroke="#4e5e58" stroke-width="6"/>
           <path d="M47 337V71h330v265" fill="#576660"/>
           <path d="M55 91h313M55 113h313M55 138h313M55 163h313M55 188h313M55 213h313M55 238h313M55 263h313M55 288h313M55 313h313" stroke="#73857d" stroke-width="4"/>
           <path d="M441 113h141v93H441z" fill="#b8d0d1" stroke="#526d67" stroke-width="9"/>
           <path d="M512 115v90m-68-44h137" stroke="#526d67" stroke-width="5"/>
           <path d="M26 343h583M88 408h70m315 0h72" stroke="#eed38b" stroke-width="6"/>
           <ellipse cx="325" cy="378" rx="140" ry="15" fill="#403529" opacity=".35"/>
           <path d="M374 358l-51-171q-6-23 22-28m34 198h-152" fill="none" stroke="#bd3c2a" stroke-width="13" stroke-linecap="round"/>
           <circle cx="377" cy="367" r="29" fill="#2a393b"/><circle cx="377" cy="367" r="13" fill="#98a9a8"/>
           <path d="M238 293h97v59h-97zm14-56h81v55h-81zm9-44h59v43h-59z" fill="#c99765" stroke="#915f3b" stroke-width="4"/>
           <path d="M276 193h13v43h-13zm8 44h15v55h-15zm-7 58h18v55h-18z" fill="#dabb88"/>
        """,
    ),
    "office": (
        "#bac9c8", "#504b43",
        """<path d="M37 44h203v192H37z" fill="#c3dde0" stroke="#637a80" stroke-width="10"/>
           <path d="M140 44v192M39 143h199" stroke="#637a80" stroke-width="6"/>
           <path d="M66 217l27-127m42 119 18-90m38 74 21-89" stroke="#f5f6de" stroke-width="8" opacity=".58"/>
           <path d="M69 318h501l17 35H52z" fill="#b48159"/><path d="M56 351h532v21H56z" fill="#644c43"/>
           <path d="M86 371h22v68H86zm449 0h22v68h-22z" fill="#463d38"/>
           <path d="M271 150h221v135H271z" fill="#334a52" stroke="#1a292d" stroke-width="7"/>
           <path d="M288 166h187v103H288z" fill="#6a99a6"/>
           <path d="M368 286h23v39h-23zM336 325h91v8h-91z" fill="#283337"/>
           <path d="M275 336h163l8 8H267z" fill="#374448"/>
           <path d="M166 325h67v11h-67zM194 325V196" stroke="#394d50" fill="#394d50" stroke-width="8"/>
           <path d="M161 183q34-54 72 0l10 31h-91z" fill="#e4ad52" stroke="#915b31" stroke-width="6"/>
           <path d="M157 212h81" stroke="#f8d596" stroke-width="5"/>
           <rect x="546" y="292" width="26" height="27" rx="5" fill="#687b61"/>
        """,
    ),
    "terrace": (
        "#bbd5d9", "#aa987c",
        """<path d="M0 215q121-52 229 7 95-56 411-66v183H0z" fill="#7b9d7e"/>
           <path d="M14 303h611M29 218v82m97-82v82m98-82v82m98-82v82m98-82v82m98-82v82m98-82v82M13 235h613" stroke="#665d4d" stroke-width="7"/>
           <path d="M0 354h640m-640 42h640m-493-46-59 90m211-90-2 90m159-90 43 90" stroke="#826e5d" stroke-width="2"/>
           <ellipse cx="334" cy="388" rx="161" ry="27" fill="#5a5f52" opacity=".5"/>
           <path d="M344 96v287" stroke="#725848" stroke-width="11"/>
           <path d="M171 159q150-144 321 0-36-18-80-1-36-19-71 0-44-19-84 2-44-19-86-1z" fill="#aa4e44" stroke="#73443e" stroke-width="6"/>
           <path d="M257 158q46-112 84-96 52 2 71 96" fill="#d2866a" stroke="#73443e" stroke-width="3"/>
           <path d="M270 309l-20 81m163-81 25 81" stroke="#424d50" stroke-width="12"/>
           <ellipse cx="345" cy="304" rx="111" ry="27" fill="#c19366" stroke="#765445" stroke-width="6"/>
           <path d="M37 381l24-61 86 1 22 63m0-32-11-71h-98l-14 62m430 39 18-57h63l23 57m1-35-8-65h-79l-15 60" fill="none" stroke="#7f6952" stroke-width="9" stroke-linejoin="round"/>
        """,
    ),
    "workshop": (
        "#91aaac", "#514839",
        """<path d="M65 41h502v255H65z" fill="url(#holes)" stroke="#624736" stroke-width="7"/>
           <path d="M18 316h604v20H18zM50 336h26v104H50zm515 0h26v104h-26z" fill="#805b43"/>
           <path d="M125 116h47v17h-17v98h-14v-98h-16z" fill="#5d676f" stroke="#39474d" stroke-width="4"/>
           <rect x="137" y="176" width="22" height="57" rx="6" fill="#922f26"/>
           <path d="M213 95l17 21 16-18q15 20 1 37l-10 104h-16l-9-106q-10-20 1-38z" fill="#a7bac0" stroke="#455963" stroke-width="4"/>
           <path d="M292 104l22 58 13 20-6 56-21-10v-54l-27-58zm48 0-23 58-14 20 6 56 21-10v-54l27-58z" fill="#416c6d" stroke="#344e51" stroke-width="5"/>
           <path d="M383 83h96l28 35-25 38-25-9-16 20-18-8-17 19-19-10-16 13-8-24z" fill="#b5c3c6" stroke="#4b5d66" stroke-width="5"/>
           <path d="M493 94l32-12 12 13-23 32-14-6 8-15z" fill="#b3623b" stroke="#665142" stroke-width="5"/>
           <path d="M107 303h170l9 12H95z" fill="#b69364"/>
        """,
    ),
}


def main():
    TARGET.mkdir(exist_ok=True, parents=True)
    for name, (wall, floor, scene) in SCENES.items():
        svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440" width="640" height="440">
          <defs>
            <linearGradient id="wall" x2=".65" y2="1"><stop stop-color="#f1ecdd"/><stop offset="1" stop-color="{wall}"/></linearGradient>
            <linearGradient id="floor" x2="0" y2="1"><stop stop-color="{wall}"/><stop offset="1" stop-color="{floor}"/></linearGradient>
            <pattern id="holes" patternUnits="userSpaceOnUse" width="18" height="18"><rect width="18" height="18" fill="#c19d76"/><circle cx="9" cy="9" r="1.5" fill="#6d5a48"/></pattern>
          </defs>
          <path d="M0 0h640v338H0z" fill="url(#wall)"/>
          <path d="M0 337h640v103H0z" fill="url(#floor)"/>
          {scene.strip()}
        </svg>\n"""
        (TARGET / f"{name}.svg").write_text(svg, encoding="utf-8")


if __name__ == "__main__":
    main()
