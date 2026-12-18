(() => {
  "use strict";
  const canvas = document.getElementById("previewCanvas");
  const ctx = canvas.getContext("2d");
  const $ = id => document.getElementById(id);
  const template = new Image();
  template.src = "assets/template.png";
  let avatar = null;

  const defaults = {
    heading: "Цитата года", quote: "", author: "",
    quoteSize: 38, authorSize: 62, italicQuote: true, avatarFit: "cover"
  };

  function roundedRect(x,y,w,h,r){
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
  }

  function drawAvatar(img, x, y, w, h, fit) {
    ctx.save();
    roundedRect(x,y,w,h,22);
    ctx.clip();
    if (fit === "contain") {
      const scale = Math.min(w/img.width,h/img.height);
      const dw = img.width*scale, dh = img.height*scale;
      ctx.fillStyle = "rgba(7,18,38,.5)";
      ctx.fillRect(x,y,w,h);
      ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
    } else {
      const scale = Math.max(w/img.width,h/img.height);
      const sw=w/scale, sh=h/scale;
      const sx=(img.width-sw)/2, sy=(img.height-sh)/2;
      ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h);
    }
    ctx.restore();
  }

  function wrapLines(text, maxWidth, font) {
    ctx.font = font;
    const paragraphs = text.replace(/\r/g,"").split("\n");
    const result = [];
    for (const paragraph of paragraphs) {
      if (!paragraph.trim()) { result.push(""); continue; }
      const words = paragraph.trim().split(/\s+/);
      let line = "";
      for (const word of words) {
        const test = line ? line + " " + word : word;
        if (ctx.measureText(test).width > maxWidth && line) {
          result.push(line);
          line = word;
        } else line = test;
      }
      if (line) result.push(line);
    }
    return result;
  }

  function drawTextFit(text, x, y, maxWidth, font, color, lineHeight, maxLines=10) {
    if (!text.trim()) return;
    ctx.save();
    ctx.fillStyle = color;
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const lines = wrapLines(text, maxWidth, font);
    ctx.font = font;
    const visible = lines.slice(0,maxLines);
    visible.forEach((line,i) => {
      let output = line;
      if (i === maxLines-1 && lines.length > maxLines) {
        while (output.length && ctx.measureText(output+"…").width > maxWidth) output=output.slice(0,-1);
        output += "…";
      }
      ctx.fillText(output,x,y+i*lineHeight,maxWidth);
    });
    ctx.restore();
  }

  function draw() {
    const W=canvas.width, H=canvas.height;
    ctx.clearRect(0,0,W,H);
    if (template.complete && template.naturalWidth) ctx.drawImage(template,0,0,W,H);

    // Empty avatar frame, matching the original left-side portrait position.
    const avatarBox = {x:126,y:194,w:390,h:524};
    ctx.save();
    ctx.shadowColor="rgba(178,220,255,.62)";
    ctx.shadowBlur=15;
    ctx.lineWidth=3;
    ctx.strokeStyle="rgba(226,243,255,.94)";
    roundedRect(avatarBox.x,avatarBox.y,avatarBox.w,avatarBox.h,25);
    ctx.stroke();
    ctx.restore();

    if (avatar) {
      drawAvatar(avatar,avatarBox.x+4,avatarBox.y+4,avatarBox.w-8,avatarBox.h-8,$("avatarFit").value);
    } else {
      ctx.save();
      ctx.fillStyle="rgba(255,255,255,.045)";
      roundedRect(avatarBox.x+4,avatarBox.y+4,avatarBox.w-8,avatarBox.h-8,21);
      ctx.fill();
      ctx.restore();
    }

    const quote=$("quote").value.trim();
    const quoteSize=Number($("quoteSize").value);
    const quoteFont=`${$("italicQuote").checked?"italic ":""}${quoteSize}px Arial`;
    drawTextFit(quote,550,194,930,quoteFont,"#f8faff",quoteSize*1.34,8);

    const author=$("author").value.trim();
    if(author){
      ctx.save();
      ctx.fillStyle="#ffffff";
      ctx.font=`bold ${Number($("authorSize").value)}px Arial`;
      ctx.textAlign="left";
      ctx.textBaseline="alphabetic";
      ctx.fillText(author,535,704,950);
      ctx.restore();
    }

    // Redraw the heading badge with a width based on the actual text.
    // This replaces the fixed-size label baked into the background template.
    const heading=$("heading").value.trim() || "Цитата года";
    ctx.save();
    const badgeFont="bold 43px Arial";
    ctx.font=badgeFont;
    const textWidth=ctx.measureText(heading).width;
    const badgeHeight=76;
    // Keep enough width to fully cover the original baked-in "Цитата года"
    // label from the background image, then grow with the new heading.
    const badgeWidth=Math.max(390, Math.ceil(textWidth+54));
    const badgeX=80, badgeY=42;

    // Light-blue offset edge visible on the left of the original TN badge.
    ctx.fillStyle="#a9d8ff";
    roundedRect(badgeX-10,badgeY,badgeWidth+10,badgeHeight,19);
    ctx.fill();

    // Main dark-blue pill expands to fit long headings.
    ctx.fillStyle="#263c70";
    roundedRect(badgeX,badgeY,badgeWidth,badgeHeight,18);
    ctx.fill();

    ctx.font=badgeFont;
    ctx.fillStyle="#ffffff";
    ctx.textBaseline="middle";
    ctx.textAlign="left";
    ctx.fillText(heading,badgeX+22,badgeY+badgeHeight/2);
    ctx.restore();

    $("quoteCount").textContent=String($("quote").value.length);
    $("quoteSizeValue").textContent=String(quoteSize);
    $("authorSizeValue").textContent=$("authorSize").value;
    $("removeAvatar").disabled=!avatar;
  }

  function loadAvatar(file) {
    if(!file) return;
    if(!file.type.startsWith("image/")) {
      alert("Пожалуйста, выберите файл изображения.");
      return;
    }
    const reader=new FileReader();
    reader.onload=()=>{
      const img=new Image();
      img.onload=()=>{avatar=img;draw();};
      img.onerror=()=>alert("Не удалось открыть это изображение.");
      img.src=reader.result;
    };
    reader.readAsDataURL(file);
  }

  ["heading","quote","author","quoteSize","authorSize","italicQuote","avatarFit"]
    .forEach(id=>$(id).addEventListener("input",draw));
  $("avatarInput").addEventListener("change",e=>loadAvatar(e.target.files[0]));
  $("removeAvatar").addEventListener("click",()=>{
    avatar=null;
    $("avatarInput").value="";
    draw();
  });
  $("downloadBtn").addEventListener("click",()=>{
    const link=document.createElement("a");
    link.download="tn-quote.png";
    link.href=canvas.toDataURL("image/png");
    link.click();
  });
  $("resetBtn").addEventListener("click",()=>{
    $("heading").value=defaults.heading;
    $("quote").value=defaults.quote;
    $("author").value=defaults.author;
    $("quoteSize").value=defaults.quoteSize;
    $("authorSize").value=defaults.authorSize;
    $("italicQuote").checked=defaults.italicQuote;
    $("avatarFit").value=defaults.avatarFit;
    $("avatarInput").value="";
    avatar=null;
    draw();
  });

  template.addEventListener("load",draw);
  template.addEventListener("error",()=>{
    ctx.fillStyle="#17315e";ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle="#fff";ctx.font="28px Arial";ctx.fillText("Не удалось загрузить assets/template.png",50,80);
  });
  draw();
})();
