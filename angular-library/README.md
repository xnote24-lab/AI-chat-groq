# Angular Library Version of AI Chat (Copy/Paste Ready)

This folder contains a **normal Angular module/component structure** for your Groq chat app.

## 1) Copy these files into your Angular project

Copy everything inside:

- `angular-library/projects/ai-chat-lib/src/lib`
- `angular-library/projects/ai-chat-lib/src/public-api.ts` (optional for library barrel export)

## 2) Add module import in your Angular app/module

```ts
import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { AppComponent } from './app.component';
import { AiChatLibModule } from './ai-chat-lib/ai-chat-lib.module';

@NgModule({
  declarations: [AppComponent],
  imports: [BrowserModule, AiChatLibModule],
  bootstrap: [AppComponent]
})
export class AppModule {}
```

## 3) Use in template

```html
<groq-ai-chat [apiKey]="apiKey" title="AI Chat Assistant"></groq-ai-chat>
```

## 4) App component example

```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html'
})
export class AppComponent {
  apiKey = 'your_groq_api_key_here';
}
```

## 5) Features included

- Groq chat completion API calls
- localStorage auto-persistence
- Save / load / delete chat history
- Export chat as `.txt`
