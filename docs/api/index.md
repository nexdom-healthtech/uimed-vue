---
lastUpdated: false
editLink: false
sidebar: false
footer: false
aside: false
prev: false
next: false
---

# APIs Disponíveis

<hr>

<div style="display: flex; flex-wrap: wrap; gap: 12px;">
    <div v-for="(api, index) in apis" class="info custom-block" :key="index">
        <p class="custom-block-title custom-block-title-default">{{ api.group.toUpperCase() }}</p>
        <ul v-for="(method, index) in api.methods" :key="index">
            <li>
                <a :href="method.link">{{ method.text }}</a>
            </li>
        </ul>
    </div>
</div>

<script lang="ts" setup>
const apis = [
    {
        group: "Componentes",
        methods: [
            { text: "AdvancedTable", link: "./components/advanced-table" },
            { text: "Alert", link: "./components/alert" },
            { text: "AutocompleteField", link: "./components/autocomplete-field" },
            { text: "Button", link: "./components/button" },
            { text: "Checkbox", link: "./components/checkbox" },
            { text: "Chips", link: "./components/chips" },
            { text: "Content Area", link: "./components/sections/section" },
            { text: "Data Set", link: "./components/data-sets/data-set" },
            { text: "DateTimeField", link: "./components/date-time-field" },
            { text: "Details", link: "./components/details" },
            { text: "DetailsItem", link: "./components/details-item" },
            { text: "Diagram", link: "./components/diagram" },
            { text: "Dialog", link: "./components/dialog" },
            { text: "FileField", link: "./components/file-field" },
            { text: "Form", link: "./components/form" },
            { text: "Grid", link: './components/grid/container' },
            { text: "IconButton", link: "./components/icon-button" },
            { text: "Img", link: "./components/img" },
            { text: "Link", link: "./components/link" },
            { text: "Main", link: './components/main' },
            { text: "MaskField", link: "./components/mask-field" },
            { text: "OtpField", link: "./components/otp-field" },
            { text: "PageTransition", link: "./components/page-transition" },
            { text: "Radio", link: "./components/radio" },
            { text: "Steps", link: "./components/steps" },
            { text: "StepsContent", link: "./components/steps-content" },
            { text: "StepsItem", link: "./components/steps-item" },
            { text: "SideContent", link: "./components/side-content" },
            { text: "Table", link: "./components/table" },
            { text: "Tabs", link: "./components/tabs" },
            { text: "TabsContent", link: "./components/tabs-content" },
            { text: "TabsItem", link: "./components/tabs-item" },
            { text: "TextField", link: "./components/text-field" },
            { text: "Tip", link: "./components/tip" }
        ]
    },
    {
        group: "Composables",
        methods: [
            { text: "useToast", link: "./composables/use-toast" },
            { text: "useRunOrToast", link: "./composables/use-run-or-toast" },
            { text: "useDialog", link: "./composables/use-dialog" },
            { text: "useConfirm", link: "./composables/use-confirm" },
            { text: "useUnsavedChanges", link: "./composables/use-unsaved-changes" },
        ]
    },
];
</script>
