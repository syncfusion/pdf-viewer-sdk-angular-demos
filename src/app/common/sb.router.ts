import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

// Syncfusion
import { PdfViewerSampleModule } from '../pdfviewer/pdfviewer.module';

const appRoutes: any = [
    { path: 'pdfviewer', loadChildren: PdfViewerSampleModule }
];

@NgModule({
    imports: [
        PdfViewerSampleModule,
        RouterModule.forRoot(appRoutes)
    ],
    declarations: [
    ],
    exports: [
        RouterModule,
    ]
})
export class SBRoutingModule { }